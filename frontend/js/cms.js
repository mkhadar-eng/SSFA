(function () {
  var script = document.currentScript;
  var base = (script && script.getAttribute('data-api-base') || window.location.origin).replace(/\/$/, '');

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[character];
    });
  }

  async function get(path) {
    var response = await fetch(base + '/api/' + path, { cache: 'no-store' });
    if (!response.ok) throw new Error('Request for ' + path + ' failed (' + response.status + ')');
    return response.json();
  }

  function applySettings(settings) {
    document.querySelectorAll('[data-cms-text]').forEach(function (element) {
      var key = element.getAttribute('data-cms-text');
      if (Object.prototype.hasOwnProperty.call(settings, key)) {
        element.textContent = settings[key];
      }
    });

    document.querySelectorAll('[data-cms-href]').forEach(function (element) {
      var key = element.getAttribute('data-cms-href');
      if (!Object.prototype.hasOwnProperty.call(settings, key)) return;

      var value = String(settings[key] || '').trim();
      var prefix = element.getAttribute('data-cms-prefix') || '';
      if (prefix === 'tel:') value = value.replace(/[^\d+]/g, '');
      if (prefix === 'https://wa.me/') value = value.replace(/\D/g, '');
      if (!value) {
        element.removeAttribute('href');
        return;
      }

      var href = prefix + value;
      try {
        var url = new URL(href, window.location.href);
        if (['http:', 'https:', 'mailto:', 'tel:'].indexOf(url.protocol) !== -1) {
          element.setAttribute('href', href);
        }
      } catch (error) {
        console.warn('Ignoring invalid dashboard link for "' + key + '".', error);
      }
    });
  }

  function imageUrl(value) {
    if (!value) return '';
    try {
      var url = new URL(value, base);
      return ['http:', 'https:'].indexOf(url.protocol) !== -1 ? url.href : '';
    } catch (error) {
      return '';
    }
  }

  async function renderList(container) {
    var collection = container.getAttribute('data-cms-list');
    var template = container.querySelector(':scope > template');
    if (!template) return;

    var response = await fetch(base + '/api/' + collection, { cache: 'no-store' });
    if (!response.ok) throw new Error('Request for ' + collection + ' failed (' + response.status + ')');
    var items = await response.json();
    if (!Array.isArray(items)) throw new Error('Invalid response for ' + collection);
    if (!items.length && response.headers.get('X-CMS-Managed') !== 'true') return;

    var html = items.map(function (item) {
      return template.innerHTML.replace(/\{\{(\w+)\}\}/g, function (match, key) {
        if (key === 'image') return escapeHtml(imageUrl(item.image));
        return escapeHtml(item[key]);
      });
    }).join('');

    Array.from(container.children).forEach(function (child) {
      if (child !== template) child.remove();
    });
    if (html) container.insertAdjacentHTML('beforeend', html);

    container.querySelectorAll('[data-cms-image]').forEach(function (image) {
      var source = image.getAttribute('data-cms-image');
      image.removeAttribute('data-cms-image');
      if (source) image.setAttribute('src', source);
      else image.remove();
    });
  }

  document.addEventListener('DOMContentLoaded', async function () {
    try {
      applySettings(await get('settings'));
    } catch (error) {
      console.warn('Could not load dashboard site details; showing page defaults.', error);
    }

    var lists = Array.from(document.querySelectorAll('[data-cms-list]'));
    await Promise.all(lists.map(async function (container) {
      try {
        await renderList(container);
      } catch (error) {
        console.warn('Could not load dashboard content for "' + container.getAttribute('data-cms-list') + '".', error);
      }
    }));
  });
})();
