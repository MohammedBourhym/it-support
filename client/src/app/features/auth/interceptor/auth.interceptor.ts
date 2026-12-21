import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../service/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);



  // Add access token to request
  const token = authService.getAccessToken();
  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    console.log(token)

    return next(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Handle 401 unauthorized - try to refresh token
        // if (error.status === 401) {
        //   return authService.refreshToken().pipe(
        //     switchMap(() => {
        //       // Retry original request with new token
        //       const newToken = authService.getAccessToken();
        //       const retryReq = req.clone({
        //         setHeaders: {
        //           Authorization: `Bearer ${newToken}`
        //         }
        //       });
        //       return next(retryReq);
        //     }),
        //     catchError(() => {
        //       // Refresh failed, logout user
        //       authService.logout();
        //       return throwError(() => error);
        //     })
        //   );
        // }
        return throwError(() => error);
      })
    );
  }

  return next(req);
};
