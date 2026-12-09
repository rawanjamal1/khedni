const paths = {
  home: "m3 10 9-7 9 7v10H3z M9 20v-6h6v6",
  route: "M6 5h7a3 3 0 0 1 0 6h-2a3 3 0 0 0 0 6h7 M6 5h.01M18 17h.01",
  ticket: "M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z M13 8v2m0 4v2",
  wallet: "M4 6h15v13H4z M4 6l12-3 M19 10h-5v5h5m-3-2h.01",
  settings: "M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4",
  support: "M4 5h16v10H9l-5 4z M8 10h8",
  add: "M12 5v14M5 12h14",
  requests: "M6 4h12v16H6z M9 8h6m-6 4h6m-6 4h4",
  earnings: "M4 19h16M7 16v-4m5 4V8m5 8V5",
  profile: "M5 20v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2 M12 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  appearance: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 0v18",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "m6 6 12 12M18 6 6 18",
};

export default function Icon({ name }) {
  return <svg className="ui-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} />
  </svg>;
}
