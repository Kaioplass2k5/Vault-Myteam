export function redirectSystemPath({path}:{path:string;initial:boolean}){
  // The auth listener processes the original URL and exchanges the OAuth code.
  if(path.split(/[?#]/)[0].endsWith('/auth/callback'))return '/';
  return path;
}
