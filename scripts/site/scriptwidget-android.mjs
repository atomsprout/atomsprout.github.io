import {esc, external} from './catalog.mjs';

export function scriptWidgetAndroidPage(product, {group, testing, listing}) {
  const {preview, requirement, after_install: afterInstall} = product.android_beta;
  const screenshots = '/scriptwidget/assets/platforms';

  return {
    title: 'ScriptWidget for Android',
    description: 'Build home screen widgets with JavaScript and JSX. See ScriptWidget on Android, join the Google Play test, or download the signed preview APK.',
    route: '/scriptwidget/android/',
    styles: ['/assets/products/scriptwidget-android.css'],
    body: `<div class="sw-android wrap">
      <a class="back" href="/scriptwidget/">← ScriptWidget</a>
      <section class="sw-android-hero" aria-labelledby="android-title">
        <div class="sw-android-intro">
          <p class="eyebrow">ScriptWidget · Android preview</p>
          <h1 id="android-title">Build widgets for your home screen.</h1>
          <p class="sw-android-lede">Start with a template, edit it with JavaScript and JSX, and see your widget change as you type.</p>
          <div class="sw-android-actions">
            <a class="button primary" href="#closed-testing">Join the Play test <span aria-hidden="true">↓</span></a>
            <a class="button sw-android-secondary" href="#apk-download">Download APK</a>
          </div>
          <p class="sw-android-note">${esc(requirement)}</p>
        </div>
        <div class="sw-android-screens">
          <figure>
            <a href="${screenshots}/android-editor.webp" aria-label="View the live editor screenshot at full size" ${external}>
              <img src="${screenshots}/android-editor.webp" width="640" height="1422" alt="The JSX editor showing a live preview of an Activity Rings widget">
            </a>
            <figcaption>In the live editor</figcaption>
          </figure>
          <figure>
            <a href="${screenshots}/android-home.webp" aria-label="View the home screen screenshot at full size" ${external}>
              <img src="${screenshots}/android-home.webp" width="640" height="1138" alt="Activity Rings and weather widgets on a Pixel home screen">
            </a>
            <figcaption>On the home screen</figcaption>
          </figure>
        </div>
      </section>

      <section id="closed-testing" class="sw-android-test" aria-labelledby="test-title">
        <h2 id="test-title">Join the Google Play closed test</h2>
        <p>Use the Google account on your Android phone for all three steps.</p>
        <ol class="sw-android-steps" role="list">
          <li>
            <span class="sw-android-step" aria-hidden="true">1</span>
            <h3>Join the testers group</h3>
            <p>Join the AtomSprout Google Group. If you’re already a member, go to step 2.</p>
            <a class="text-link" href="${group}" ${external}>Open the Google Group ↗</a>
          </li>
          <li>
            <span class="sw-android-step" aria-hidden="true">2</span>
            <h3>Become a tester</h3>
            <p>Open ScriptWidget’s testing page and tap <strong>Become a tester</strong>.</p>
            <a class="text-link" href="${testing}" ${external}>Open the opt-in page ↗</a>
          </li>
          <li>
            <span class="sw-android-step" aria-hidden="true">3</span>
            <h3>Install ScriptWidget</h3>
            <p>Install from Google Play. If the listing is unavailable after opting in, wait a few minutes and try again.</p>
            <a class="text-link" href="${listing}" ${external}>Open Google Play ↗</a>
          </li>
        </ol>
        <div class="sw-android-feedback">
          <p>${esc(afterInstall)} <a href="/scriptwidget/support/">Tell us how it went.</a></p>
          <a href="${testing}" ${external}>Manage test participation ↗</a>
        </div>
      </section>

      <section id="apk-download" class="sw-android-download" aria-labelledby="apk-title">
        <div>
          <h2 id="apk-title">Download the Android preview</h2>
          <p>Version ${esc(preview.version)} · ${esc(requirement)}</p>
          <p>Open the downloaded APK on your phone and allow your browser to install unknown apps if Android asks.</p>
        </div>
        <a class="button sw-android-secondary" href="${esc(preview.apk_url)}">Download signed APK <span aria-hidden="true">↓</span></a>
      </section>
    </div>`,
  };
}
