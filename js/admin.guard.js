// Admin route protection
// This script runs on admin.html and redirects non-admin users
// to the password screen (admin-login.html). It also allows
// already authenticated admins to proceed without re-entering password.
(function(){
  // If not logged as admin, redirect immediately
  if(!StorageLF.isAdmin()){
    // Preserve intent: go to login page
    location.replace('admin-login.html');
  }
})();