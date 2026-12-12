const htmlPages = new Set([
  '/about',
  '/contact',
  '/privacy',
  '/terms',
  '/product-guide',
  '/blog/amazon-image-size-guide',
  '/blog/instagram-image-dimensions',
  '/blog/webp-vs-jpg',
  '/blog/shopify-image-compression',
  '/blog/etsy-photo-requirements',
  '/blog/ebay-image-requirements',
  '/blog/remove-background-product-photos',
  '/blog/youtube-thumbnail-size',
  '/blog/image-compression-guide',
  '/tools/amazon-image-size-converter',
  '/tools/shopify-image-optimizer',
  '/tools/etsy-photo-resize',
  '/tools/ebay-image-compressor',
  '/tools/product-photo-background-remover',
  '/tools/instagram-post-size',
  '/tools/youtube-thumbnail-size',
  '/tools/linkedin-banner-size',
  '/tools/twitter-header-size',
  '/tools/facebook-cover-photo-size',
]);

const indexPages = new Map([
  ['/index', '/'],
  ['/index.html', '/'],
  ['/blog', '/blog/'],
  ['/blog/index', '/blog/'],
  ['/blog/index.html', '/blog/'],
  ['/QUICKSTART', '/QUICKSTART'],
  ['/QUICKSTART.html', '/QUICKSTART'],
]);

export const config = {
  runtime: 'nodejs',
  matcher: [
    '/blog/:path*',
    '/tools/:path*',
    '/:page(index|about|contact|privacy|terms|product-guide|QUICKSTART){.html}?',
    '/:slug([a-z0-9]+(?:-[a-z0-9]+)+){.html}?',
  ],
};

export default function middleware(request) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/$/, '');
  const stem = path.replace(/\.html$/, '');
  // 旧博客目录曾跳掉尾斜杠，使文章链接被误解析到根目录。
  const page = [stem, '/blog' + stem].find(candidate => htmlPages.has(candidate));
  const destination = indexPages.get(path) ?? (page ? page + '.html' : null);

  if (destination && destination !== url.pathname) {
    // 保留参数的顺序和重复项，避免影响推广来源统计。
    return new Response(null, {
      status: 308,
      headers: { Location: destination + url.search },
    });
  }

  // 其余请求交给托管平台继续提供原页面或返回原有状态。
  return new Response(null, { headers: { 'x-middleware-next': '1' } });
}
