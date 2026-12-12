/* Redirect worker: portfolio.samme3.workers.dev -> insaf-portfolio.samme3.workers.dev */
export default {
  fetch(request) {
    const u = new URL(request.url);
    const target = 'https://insaf-portfolio.samme3.workers.dev' + u.pathname + u.search;
    return Response.redirect(target, 301);
  }
};
