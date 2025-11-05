// ==UserScript==
// @name         SAP Core Helper
// @namespace    flex.sap.core
// @version      1.1
// @description  Common helper utilities for SAP Fiori Tampermonkey scripts (debounce, waitFor, hookSAP without attachViewCreated, etc.)
// @author       FlexNiko
// @grant        none
// ==/UserScript==
//
// 📘 Usage:
// Add this line to other SAP scripts:
// @require https://raw.githubusercontent.com/<yourname>/<yourrepo>/main/sap-core-helper.user.js
//
// Then use:
// const { debounce, waitFor, hookSAP, isTargetHash, observeDOM } = window.sapHelper;

(function () {
  'use strict';

  const sapHelper = {
    /**
     * Waits until a DOM element matching selector exists.
     */
    waitFor(selector, cb, { timeout = 20000, interval = 300 } = {}) {
      const start = Date.now();
      const h = setInterval(() => {
        const el = document.querySelector(selector);
        if (el) {
          clearInterval(h);
          cb(el);
        } else if (Date.now() - start > timeout) {
          clearInterval(h);
          console.debug('⌛ waitFor timeout for', selector);
        }
      }, interval);
    },

    /**
     * Debounce wrapper to avoid too-frequent calls.
     */
    debounce(fn, delay = 500) {
      let t;
      return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn(...args), delay);
      };
    },

    /**
     * Hooks into SAP hash changes only (no attachViewCreated).
     * @param {function} initFn - called on hash/navigation changes
     */
    hookSAP(initFn) {
      try {
        const shell = window.sap?.ushell?.Container?.getService?.('CrossApplicationNavigation');
        if (shell?.attachShellHashChanged) {
          shell.attachShellHashChanged(() => {
            console.debug('🔁 ShellHashChanged');
            initFn();
          });
        } else {
          console.debug('ℹ️ No ShellHashChanged hook available — fallback only');
        }
      } catch (err) {
        console.warn('⚠️ SAP hookSAP() failed:', err);
      }
    },

    /**
     * Checks if current URL hash matches given target.
     */
    isTargetHash(hash) {
      return location.hash.includes(hash);
    },

    /**
     * Observes the DOM for major changes.
     * Returns the observer instance.
     */
    observeDOM(callback) {
      const observer = new MutationObserver(() => callback());
      observer.observe(document.body, { childList: true, subtree: true });
      console.debug('👁 sapHelper observer started');
      return observer;
    },

    /**
     * Logs info banner for debugging.
     */
    logBanner(name, version) {
      console.debug(`🧩 Loaded ${name} Helper v${version}`);
    },
  };

  // Expose globally
  window.sapHelper = sapHelper;
  sapHelper.logBanner('SAP Core', '1.1');
})();
