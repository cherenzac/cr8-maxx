/* Shared by projects that draw an SVG: download it, turn it into a PNG, or copy the page's link.
   Each call reports what happened through say(text). */
(function () {
  'use strict';
  function download(blob, name, say) {
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    say(`Saved ${name}.`);
    if (globalThis.Cr8) Cr8.done();
  }
  const toBlob = (svg) => new Blob([svg], { type: 'image/svg+xml' });
  function downloadPng(svg, width, height, name, say) {
    const failed = () => say('The PNG could not be made. Download the SVG instead.');
    const url = URL.createObjectURL(toBlob(svg));
    const image = new Image();
    image.onload = () => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      canvas.getContext('2d').drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => (blob ? download(blob, name, say) : failed()), 'image/png');
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      failed();
    };
    image.src = url;
  }
  async function copyLink(say) {
    try {
      await navigator.clipboard.writeText(location.href);
      say('Link copied.');
      if (globalThis.Cr8) Cr8.done();
    } catch {
      say('Copying is blocked here. The link is in your address bar.');
    }
  }
  globalThis.Save = {
    download,
    downloadSvg: (svg, name, say) => download(toBlob(svg), name, say),
    downloadPng,
    copyLink,
  };
})();
