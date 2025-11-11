// utils/jwtHelper.ts (Client-Side Utility)
import { jwtDecode } from 'jwt-decode'; // You are using jwt-decode to decode the token
import Cookies from 'js-cookie'; // Using js-cookie to retrieve the token from cookies

export const isTokenExpired = (): boolean => {
  try {
    const token = Cookies.get("token"); // Retrieve the token from cookies using js-cookie

    if (!token) {
      return true; // If no token, consider expired
    }

    // Decode the JWT to access the 'exp' claim
    const decoded: { exp: number } = jwtDecode(token);

    // Get the current time in seconds
    const currentTime = Math.floor(Date.now() / 1000);

    // Return true if the token is expired
    return decoded.exp < currentTime;
  } catch (error) {
    console.error("Error decoding the token:", error);
    return true; // Treat it as expired if there’s an error
  }
};
