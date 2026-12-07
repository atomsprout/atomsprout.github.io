import {esc, external} from './catalog.mjs';

export function androidTestingPage(product) {
  const {name, slug, android_beta: beta} = product;
  const {preview, requirement, after_install: afterInstall, presentation} = beta;
  const group = 'https://groups.google.com/g/atomsprout';
  const testing = `https://play.google.com/apps/testing/${beta.package}`;
  const listing = `https://play.google.com/store/apps/details?id=${beta.package}`;
  const directDownload = preview?.primary;
  const playAction = `<a class="button ${directDownload ? 'android-testing-secondary' : 'primary'}" href="#closed-testing">Join the Play test <span aria-hidden="true">↓</span></a>`;
  const downloadAction = preview
    ? `<a class="button ${directDownload ? 'primary' : 'android-testing-secondary'}" href="${directDownload ? esc(preview.apk_url) : '#apk-download'}">Download APK</a>`
    : '';
  const download = preview ? `
      <section id="apk-download" class="android-testing-download" aria-labelledby="apk-title">
        <div>
          <h2 id="apk-title">Download the Android preview</h2>
          <p>Version ${esc(preview.version)} · ${esc(requirement)}</p>
          <p>Open the downloaded APK on your phone and allow your browser to install unknown apps if Android asks.</p>
          ${preview.installation_note ? `<p>${esc(preview.installation_note)}</p>` : ''}
        </div>
        <a class="button android-testing-secondary" href="${esc(preview.apk_url)}">Download signed APK <span aria-hidden="true">↓</span></a>
      </section>` : '';

  return {
    title: `${name} for Android`,
    description: `${presentation.intro} Join the Google Play closed test.${preview ? ' A signed preview APK is also available.' : ''}`,
    route: `/${slug}/android/`,
    styles: ['/assets/products/android-testing.css'],
    body: `<div class="android-testing android-testing-${esc(slug)} wrap">
      <a class="back" href="/${esc(slug)}/">← ${esc(name)}</a>
      <section class="android-testing-hero" aria-labelledby="android-title">
        <div class="android-testing-intro">
          <p class="eyebrow">${esc(name)} · Android preview</p>
          <h1 id="android-title">${esc(presentation.headline)}</h1>
          <p class="android-testing-lede">${esc(presentation.intro)}</p>
          <div class="android-testing-actions">
            ${directDownload ? downloadAction + playAction : playAction + downloadAction}
          </div>
          <p class="android-testing-note">${esc(requirement)}</p>
        </div>
        <div class="android-testing-screens">
          ${presentation.screenshots.map(shot => `<figure>
            <a href="${esc(shot.src)}" aria-label="${esc(shot.caption)} (full-size screenshot)" ${external}>
              <img src="${esc(shot.src)}" width="${shot.width}" height="${shot.height}" alt="${esc(shot.alt)}">
            </a>
            <figcaption>${esc(shot.caption)}</figcaption>
          </figure>`).join('\n')}
        </div>
      </section>

      <section id="closed-testing" class="android-testing-enrollment" aria-labelledby="test-title">
        <h2 id="test-title">Join the Google Play closed test</h2>
        <p>Use the Google account on your Android phone for all three steps.</p>
        <ol class="android-testing-steps" role="list">
          <li>
            <span class="android-testing-step" aria-hidden="true">1</span>
            <h3>Join the testers group</h3>
            <p>Join the AtomSprout Google Group. If you’re already a member, go to step 2.</p>
            <a class="text-link" href="${group}" ${external}>Open the Google Group ↗</a>
          </li>
          <li>
            <span class="android-testing-step" aria-hidden="true">2</span>
            <h3>Become a tester</h3>
            <p>Open the ${esc(name)} testing page and tap <strong>Become a tester</strong>.</p>
            <a class="text-link" href="${testing}" ${external}>Open the opt-in page ↗</a>
          </li>
          <li>
            <span class="android-testing-step" aria-hidden="true">3</span>
            <h3>Install ${esc(name)}</h3>
            <p>Install from Google Play. If the listing is unavailable after opting in, wait a few minutes and try again.</p>
            <a class="text-link" href="${listing}" ${external}>Open Google Play ↗</a>
          </li>
        </ol>
        <div class="android-testing-feedback">
          <p>${esc(afterInstall)} <a href="/${esc(slug)}/support/">Tell us how it went.</a></p>
          <a href="${testing}" ${external}>Manage test participation ↗</a>
        </div>
      </section>
      ${download}
    </div>`,
  };
}
