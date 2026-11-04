import Image from "next/image";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card px-4 py-6 text-center text-xs text-muted">
      <Image
        src="/icon.svg"
        alt=""
        aria-hidden
        unoptimized
        width={28}
        height={32}
        className="mx-auto mb-2 h-8 w-7"
      />
      <p>
        Creado por{" "}
        <a
          href="https://github.com/diegoperea20"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent transition-colors hover:underline"
        >
          Diego Ivan Perea Montealegre
        </a>{" "}
        · MyKShowList
      </p>
    </footer>
  );
}
