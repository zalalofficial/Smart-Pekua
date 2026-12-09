
import { App } from "@capacitor/app";

const capacitor = window.Capacitor;

if (
    capacitor &&
    typeof capacitor.isNativePlatform === "function" &&
    capacitor.isNativePlatform()
) {
    window.SmartPekuaNativeAppInfo = {
        getInfo: async () => {
            return await App.getInfo();
        }
    };
}
