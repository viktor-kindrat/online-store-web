export default function AdminHomePage() {
  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Адмінпанель</h1>
      <p className="text-black/60 dark:text-white/60">
        Оберіть розділ у меню. Доступ контролюється на боці API — обліковий
        запис без прав адміністратора отримає відмову.
      </p>
    </div>
  );
}
