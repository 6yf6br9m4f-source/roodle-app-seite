/* Die zwei Angaben, mit denen die App ihren Supabase-Server findet (backend/README.md, Schritt 8).
 * Beides darf öffentlich sein: die Project URL und der Schlüssel "anon" oder "publishable". Den Schlüssel "service_role"
 * oder "secret" gehört NIE hierher, in kein Repo und in keine App; backend.js lehnt ihn ab, und die Prüfung sucht ihn im
 * ganzen Bundle. Leer heißt: Version 1.0 Verhalten, die App spricht mit niemandem.
 * Version 1.0 lädt diese Datei nicht (index.html). */
window.ROODLE_KONFIG = { url: "https://fucnpsvaltiwexdgilik.supabase.co", anonKey: "sb_publishable_4ZJygcfYlxdRnQW7HVl7Hw_SVKXhcrN", jedeStadt: true };
