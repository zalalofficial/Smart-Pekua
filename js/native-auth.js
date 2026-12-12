
/* =====================================================
   SMART PEKUA
   Native Google + Facebook Authentication Bridge
   Capacitor Firebase Authentication 7.5.0
===================================================== */

import {
    FirebaseAuthentication
} from "@capacitor-firebase/authentication";


/* ==============================
   GOOGLE NATIVE LOGIN
============================== */

async function signInWithGoogle() {

return await FirebaseAuthentication.signInWithGoogle({
    skipNativeAuth: true,
    useCredentialManager: false
});

}


/* ==============================
   FACEBOOK NATIVE LOGIN
============================== */

async function signInWithFacebook() {

    return await FirebaseAuthentication.signInWithFacebook({
        skipNativeAuth: true
    });

}


/* ==============================
   EXPOSE NATIVE AUTH BRIDGE
============================== */

window.SmartPekuaNativeAuth = {

    signInWithGoogle,

    signInWithFacebook

};


console.log(
    "Smart Pekua Native Google + Facebook Auth Bridge Ready."
);
