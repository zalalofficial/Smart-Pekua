// Admin compatibility bridge
// Uses the single shared Firebase app initialized in public/js/firebase.js.
// Keep this bridge because existing Admin modules import "./firebase.js".

export { auth, db } from "../../js/firebase.js";
