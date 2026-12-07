'use strict';

const transcript = document.querySelector('#transcript');
const welcome = document.querySelector('#welcome');
const form = document.querySelector('#chat-form');
const messageInput = document.querySelector('#message');
const sendButton = document.querySelector('#send');
const clearButton = document.querySelector('#clear');
const notice = document.querySelector('#notice');
const accessForm = document.querySelector('#access-form');
const accessInput = document.querySelector('#access-code');
const suggestions = [...document.querySelectorAll('#suggestions button')];

const config = window.SUPPORTFLOW_CONFIG;
let accessCode = '';
let sessionId = crypto.randomUUID();
let pending = false;
let failedRequest = null;

function showNotice(message) {
  notice.hidden = !message;
  notice.textContent = message;
}

function appendMessage(kind, text, sources = [], ticketId = null) {
  const bubble = document.createElement('article');
  bubble.classList.add('message', kind);
  bubble.setAttribute('aria-label', kind === 'customer' ? 'You' : 'TechNova assistant');
  const body = document.createElement('p');
  body.textContent = text;
  bubble.append(body);

  if (sources.length) {
    const heading = document.createElement('p');
    heading.className = 'source-heading';
    heading.textContent = 'Knowledge sources';
    const list = document.createElement('ul');
    for (const source of sources) {
      const item = document.createElement('li');
      item.textContent = source.title + ' (' + source.id + ')';
      list.append(item);
    }
    bubble.append(heading, list);
  }

  if (ticketId) {
    const ticket = document.createElement('p');
    ticket.className = 'ticket';
    ticket.textContent = 'Simulated support ticket ' + ticketId;
    bubble.append(ticket);
  }

  transcript.append(bubble);
  transcript.scrollTop = transcript.scrollHeight;
  return bubble;
}

function setPending(value) {
  pending = value;
  const locked = config.requireDemoAccess && !accessCode;
  accessForm.hidden = !locked;
  form.hidden = locked;
  sendButton.disabled = value || locked;
  clearButton.disabled = value || welcome.hidden === false;
  suggestions.forEach(button => { button.disabled = value || locked; });
  sendButton.firstChild.textContent = value ? 'Sending ' : 'Send ';
}

function isChatResponse(response) {
  return response && ['answered', 'fallback', 'escalated', 'error'].includes(response.status) &&
    typeof response.answer === 'string' && Array.isArray(response.sources) &&
    response.sources.every(source => source && typeof source.id === 'string' && typeof source.title === 'string') &&
    (response.ticket_id === null || typeof response.ticket_id === 'string');
}

async function sendMessage(text) {
  if (pending || (config.requireDemoAccess && !accessCode)) return;
  const message = text.trim();
  if (!message || message.length > 1000) {
    showNotice('Enter a message of 1 to 1,000 characters.');
    return;
  }
  const previous = failedRequest?.message === message ? failedRequest : null;
  const request = previous ?? { session_id: sessionId, request_id: crypto.randomUUID(), message };
  showNotice('');
  welcome.hidden = true;
  if (!previous) appendMessage('customer', message);
  messageInput.value = '';
  setPending(true);
  const loading = appendMessage('assistant', 'Checking TechNova’s knowledge…');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 32000);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (config.requireDemoAccess) headers['X-SupportFlow-Demo'] = accessCode;
    const response = await fetch(config.webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(request),
      signal: controller.signal
    });
    if (response.status === 401 || response.status === 403) {
      accessCode = '';
      throw new Error('The demo access code was rejected.');
    }
    let result;
    try {
      result = await response.json();
    } catch (error) {
      if (controller.signal.aborted) throw error;
      throw new Error('The support service returned an invalid response.');
    }
    if (!isChatResponse(result)) throw new Error('The support service returned an unexpected response.');
    if (!response.ok && result.status !== 'error') throw new Error('The support service is temporarily unavailable.');
    loading.remove();
    appendMessage(result.status === 'error' ? 'error' : 'assistant', result.answer, result.sources, result.ticket_id);
    failedRequest = response.status >= 500 ? request : null;
    if (failedRequest) showNotice('Send the same question again to retry.');
  } catch (error) {
    loading.remove();
    failedRequest = request;
    const detail = controller.signal.aborted ? 'The request timed out.' :
      error instanceof TypeError ? 'Could not connect to TechNova support.' : error.message;
    appendMessage('error', detail + ' Send the same question again to retry.');
  } finally {
    clearTimeout(timeout);
    setPending(false);
    if (config.requireDemoAccess && !accessCode) accessInput.focus();
    else messageInput.focus();
  }
}

accessForm.addEventListener('submit', event => {
  event.preventDefault();
  accessCode = accessInput.value.trim();
  accessInput.value = '';
  if (!accessCode) return;
  showNotice('');
  if (failedRequest) messageInput.value = failedRequest.message;
  setPending(false);
  messageInput.focus();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  sendMessage(messageInput.value);
});
messageInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    form.requestSubmit();
  }
});
suggestions.forEach(button => button.addEventListener('click', () => sendMessage(button.textContent)));
clearButton.addEventListener('click', () => {
  transcript.querySelectorAll('.message').forEach(bubble => bubble.remove());
  welcome.hidden = false;
  sessionId = crypto.randomUUID();
  failedRequest = null;
  messageInput.value = '';
  showNotice('');
  setPending(false);
  messageInput.focus();
});
setPending(false);
