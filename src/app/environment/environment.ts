export const environment: {
  apiURL: string;
  imageUrl: string;
  discountCouponUrl: string;
  basePath: string;
   backendUrl:string;
} = {
  apiURL: 'https://admin.mmj-docs.com/api/',
  backendUrl: 'https://admin.mmj-docs.com/',
  imageUrl: 'https://ppcaerlhhj5onn9r.public.blob.vercel-storage.com/appointments/file-1745218016191-867554055.png',
  discountCouponUrl: 'https://app.mmj-docs.com/booking?couponCode=',
  basePath:
    process.env.NODE_ENV === 'production'
      ? 'https://app.mmj-docs.com/'
      : 'http://localhost:3000/',
};
