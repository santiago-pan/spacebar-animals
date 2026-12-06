// CloudFront Function (viewer request) for spacebar.pancarneiro.com.
// The S3 origin only serves exact keys, so /es/ is rewritten to /es/index.html
// and /es is redirected to /es/. The root (/) is handled by the default root object.
function handler(event) {
  var request = event.request;
  var uri = request.uri;

  if (uri === "/es") {
    var qs = Object.keys(request.querystring)
      .map(function (k) {
        var v = request.querystring[k].value;
        return v ? k + "=" + v : k;
      })
      .join("&");
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: { location: { value: "/es/" + (qs ? "?" + qs : "") } },
    };
  }

  if (uri !== "/" && uri.endsWith("/")) {
    request.uri = uri + "index.html";
  }
  return request;
}
