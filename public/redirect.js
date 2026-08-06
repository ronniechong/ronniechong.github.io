// Pairs with public/404.html's redirect — decodes the intended path
// back out of the query string before React mounts, so react-router
// sees the real route (e.g. /app/about) instead of just "/".
(function (l) {
  if (l.search[1] === '/') {
    var decoded = l.search
      .slice(1)
      .split('&')
      .map(function (s) {
        return s.replace(/~and~/g, '&');
      })
      .join('?');
    window.history.replaceState(
      null,
      '',
      l.pathname.slice(0, -1) + decoded + l.hash,
    );
  }
})(window.location);
