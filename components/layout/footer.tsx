export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
      <div className="flex flex-col gap-2 border-t border-borda py-10 text-sm text-nevoa sm:flex-row sm:justify-between">
        <p>© {year} Iago Liziero</p>
        <a
          href="https://github.com/iagoliziero/portfolio-v2"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-nevoa/40 underline-offset-[0.22em] transition-colors hover:text-luz hover:decoration-current"
        >
          Código deste site no GitHub
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      </div>
    </footer>
  );
}
