window.supabaseClient = null;

const supabaseUrl = "https://xltwkvvkffwmzjlupaub.supabase.co";
const supabasePublishableKey = "sb_publishable_yoDsHcqVr4rR3pVg8dLCcg_Qwqasa-2";

const supabaseConfigurado =
    !supabaseUrl.includes("COLE_AQUI") &&
    !supabasePublishableKey.includes("COLE_AQUI");

if (supabaseConfigurado) {
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
        throw new Error("A biblioteca do Supabase não foi carregada.");
    }

    window.supabaseClient = window.supabase.createClient(
        supabaseUrl,
        supabasePublishableKey
    );
}
