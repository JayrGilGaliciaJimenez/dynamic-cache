if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(registration => {
        console.log('Service worker registrado con alcance:', registration.scope);
      })
      .catch(error => {
        console.error('Error al registrar el service worker:', error);
      });
  });
}
