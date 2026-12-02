import {products, collections, esc, arrow} from './catalog.mjs';

function selection(product) {
  const image = product.home_image || product.screenshot;
  return `<a class="selection selection-${product.slug}" href="/${product.slug}/">
    <div class="selection-image"><img src="${image}" alt="${esc(product.home_image_alt || `${product.name} interface`)}" loading="lazy" width="1200" height="750"></div>
    <div class="selection-copy"><img src="${product.icon}" width="42" height="42" alt="" loading="lazy"><h3>${esc(product.name)}</h3>${arrow}</div>
    <p>${esc(product.tagline)}</p><span class="selection-platform">${esc(product.platform)}</span>
  </a>`;
}

export function homePage() {
  const featured = products.filter(product => product.featured).sort((a, b) => a.featured - b.featured);
  return `
  <section class="hero wrap" aria-labelledby="home-title">
    <div class="hero-copy">
      <h1 id="home-title">Small ideas.<br><em>Built to grow.</em></h1>
      <p class="hero-intro">AtomSprout makes apps for everyday life, tools for your next project, and games worth getting lost in.</p>
      <a class="button primary" href="#products">Explore our products <span aria-hidden="true">↓</span></a>
    </div>
    <div class="seed-panel">
      <img class="seed-fallback" src="/assets/brand-light.png" width="160" height="160" alt="">
      <canvas class="seed-canvas" role="img" aria-label="Connected atoms and orbital paths form a seed with one growing leaf."></canvas>
      <button class="seed-motion" type="button" aria-label="Pause seed animation" hidden>Ⅱ</button>
    </div>
  </section>
  <section class="home-products wrap" id="products" aria-labelledby="featured-title">
    <div class="section-heading"><h2 id="featured-title">Featured products</h2><a class="text-link" href="#browse-title">Browse by category ${arrow}</a></div>
    <div class="selections">${featured.map(selection).join('')}</div>
  </section>
  <section class="browse wrap" aria-labelledby="browse-title">
    <div class="section-heading"><h2 id="browse-title">Browse by category</h2></div>
    <div class="collection-paths">${collections.map(c=>`<a href="/${c.id}/"><div><h3>${c.name}</h3><p>${esc(c.description)}</p></div>${arrow}</a>`).join('')}</div>
  </section>
  <section class="maker wrap">
    <div><h2>About AtomSprout</h2><p>An atom is a building block. A sprout is a beginning with room to grow. We start with a small question and build something useful from it.</p></div>
    <a class="text-link" href="/founder/">Meet the founder ${arrow}</a>
  </section>
  <section class="contact wrap"><div><h2>Need a hand?</h2><p>Find support for your app or send us feedback.</p></div><a class="button primary" href="/support/">Get support ${arrow}</a></section>`;
}
