/* Entry point: hash router. #/login, #/signup, #/forgot -> auth pages, anything else -> the app. */
const AUTH_ROUTES = { '#/login': 'login', '#/signup': 'signup', '#/forgot': 'forgot' };
function Root() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => { const h = () => setHash(location.hash); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  const page = AUTH_ROUTES[hash];
  return page ? html`<${AuthPage} key=${page} page=${page}/>` : html`<${App}/>`;
}
try { document.documentElement.dataset.theme = load().prefs.theme; } catch (e) {}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${Root}/>`);
