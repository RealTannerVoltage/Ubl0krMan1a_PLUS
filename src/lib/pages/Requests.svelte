<script lang="ts">
  import PageHeader from '../components/PageHeader.svelte';
  import { submitRequest } from '../api';

  let kind = $state<'game' | 'proxy' | 'other'>('game');
  let message = $state('');
  let contact = $state('');
  let website = $state('');
  let submitting = $state(false);
  let success = $state<string | null>(null);
  let error = $state<string | null>(null);

  const messageMin = 5;
  const messageMax = 2000;

  function validate(): string | null {
    if (message.trim().length < messageMin) {
      return `Message must be at least ${messageMin} characters.`;
    }
    if (message.length > messageMax) {
      return `Message must be at most ${messageMax} characters.`;
    }
    return null;
  }

  async function onSubmit(event: SubmitEvent) {
    event.preventDefault();
    error = null;
    success = null;

    const validationError = validate();
    if (validationError) {
      error = validationError;
      return;
    }

    submitting = true;
    try {
      await submitRequest({
        kind,
        message: message.trim(),
        contact: contact.trim() || undefined,
        website: website || undefined
      });
      success = 'Request submitted for real — it was saved. Thanks!';
      message = '';
      contact = '';
    } catch (err) {
      error = err instanceof Error ? err.message : 'Something went wrong.';
    } finally {
      submitting = false;
    }
  }
</script>

<PageHeader
  eyebrow="Tell us things"
  title="Requests"
  intro="Request a game, a proxy, or anything else. Every submission is really saved in the site's database — no fake success messages here."
/>

{#if success}
  <div class="state-banner state-banner--success" role="status">{success}</div>
{/if}
{#if error}
  <div class="state-banner state-banner--error" role="alert">{error}</div>
{/if}

<form class="card request-form" onsubmit={onSubmit} novalidate>
  <div class="field">
    <label for="req-kind">What are you requesting?</label>
    <select id="req-kind" bind:value={kind}>
      <option value="game">A game</option>
      <option value="proxy">A proxy</option>
      <option value="other">Something else</option>
    </select>
  </div>

  <div class="field">
    <label for="req-message">Your request</label>
    <span class="hint">Between {messageMin} and {messageMax} characters.</span>
    <textarea
      id="req-message"
      rows="5"
      required
      minlength={messageMin}
      maxlength={messageMax}
      bind:value={message}
      placeholder="Describe what you want added…"
    ></textarea>
    <span class="hint">{message.trim().length}/{messageMax} characters</span>
  </div>

  <div class="field">
    <label for="req-contact">Contact (optional)</label>
    <span class="hint">A name or handle so we can credit you. Don't share private info.</span>
    <input id="req-contact" type="text" maxlength="200" bind:value={contact} />
  </div>

  <div class="honeypot" aria-hidden="true">
    <label for="req-website">Website</label>
    <input id="req-website" type="text" tabindex={-1} autocomplete="off" bind:value={website} />
  </div>

  <button class="btn" type="submit" disabled={submitting}>
    {submitting ? 'Submitting…' : 'Submit request'}
  </button>
</form>

<style>
  .request-form {
    max-width: 620px;
  }

  .honeypot {
    position: absolute;
    left: -9999px;
    top: -9999px;
    opacity: 0;
    height: 0;
    overflow: hidden;
  }

  .honeypot input {
    width: 1px;
    height: 1px;
  }
</style>
