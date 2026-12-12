// P6-15: accounts for the admin. Search, role and status filters live in the URL; each row can
// change the role, a reviewer's specialties, or turn the account off. Your own row is read-only
// (the server refuses it too), and the server keeps at least one active admin (LAST_ADMIN).
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSettings } from "../../context/SettingsContext";
import { listUsers, updateUser } from "../../api/admin";
import { listDocumentTypes } from "../../api/documents";
import useFetch from "../../hooks/useFetch";
import Button from "../../components/ui/Button";
import Skeleton from "../../components/ui/Skeleton";
import EmptyState from "../../components/ui/EmptyState";
import ErrorState from "../../components/ui/ErrorState";
import Pagination from "../../components/ui/Pagination";
import "../../components/ui/Field.css";
import "../../components/document/DocumentFilters.css";
import "./Admin.css";

const ROLES = ["user", "reviewer", "admin"];
const FILTERS = ["q", "role", "isActive"];

function UserFilters({ filters, onChange }) {
  const { t } = useSettings();
  const [q, setQ] = useState(filters.q);
  const set = (name) => (event) => onChange({ ...filters, [name]: event.target.value });
  function handleSearch(event) {
    event.preventDefault();
    onChange({ ...filters, q: q.trim() });
  }

  return (
    <form
      className="document-filters"
      role="search"
      aria-label={t("users.filtersLabel")}
      onSubmit={handleSearch}
    >
      <div className="field admin-search">
        <label className="field-label" htmlFor="users-q">
          {t("users.search")}
        </label>
        <div className="admin-search-row">
          <input
            id="users-q"
            className="field-input"
            type="search"
            maxLength={100}
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
          <Button type="submit" variant="secondary">
            {t("users.searchButton")}
          </Button>
        </div>
      </div>
      <div className="field">
        <label className="field-label" htmlFor="users-role">
          {t("users.role")}
        </label>
        <select id="users-role" className="field-input" value={filters.role} onChange={set("role")}>
          <option value="">{t("filters.all")}</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {t(`roles.${role}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="field-label" htmlFor="users-active">
          {t("users.status")}
        </label>
        <select id="users-active" className="field-input" value={filters.isActive} onChange={set("isActive")}>
          <option value="">{t("filters.all")}</option>
          <option value="true">{t("users.active")}</option>
          <option value="false">{t("users.inactive")}</option>
        </select>
      </div>
    </form>
  );
}

function SpecialtiesCell({ user, types, disabled, saving, onSave }) {
  const { t, language } = useSettings();
  const [chosen, setChosen] = useState(user.specialties);
  const nameOf = (type) => (language === "ar" ? type.nameAr : type.nameEn);
  const current = types.filter((type) => user.specialties.includes(type.key)).map(nameOf);
  const toggle = (key) =>
    setChosen(chosen.includes(key) ? chosen.filter((item) => item !== key) : [...chosen, key]);

  return (
    <details className="admin-details">
      <summary>
        {current.length > 0 ? current.join(language === "ar" ? "، " : ", ") : t("users.noSpecialties")}
        <span className="admin-details-action">{t("users.editSpecialties")}</span>
      </summary>
      <fieldset className="admin-checks">
        <legend className="visually-hidden">{t("users.specialties")}</legend>
        {types
          .filter((type) => type.isActive)
          .map((type) => (
            <label key={type.key} className="admin-check">
              <input type="checkbox" checked={chosen.includes(type.key)} onChange={() => toggle(type.key)} />
              {nameOf(type)}
            </label>
          ))}
      </fieldset>
      <Button
        variant="secondary"
        loading={saving}
        disabled={disabled}
        onClick={() => onSave({ specialties: chosen })}
      >
        {t("users.saveSpecialties")}
      </Button>
    </details>
  );
}

function UserRow({ account, types, isSelf }) {
  const { t, formatDate, errorText } = useSettings();
  const [user, setUser] = useState(account);
  const [state, setState] = useState({ saving: false, message: "", error: "" });
  const locked = isSelf || state.saving;

  async function save(body) {
    setState({ saving: true, message: "", error: "" });
    try {
      setUser(await updateUser(user._id, body));
      setState({ saving: false, message: t("users.saved"), error: "" });
    } catch (err) {
      setState({ saving: false, message: "", error: errorText(err.code) });
    }
  }
  function changeRole(event) {
    const role = event.target.value;
    if (role === "admin" && !window.confirm(t("users.adminConfirm", { name: user.name }))) return;
    save({ role });
  }
  function toggleActive() {
    if (user.isActive && !window.confirm(t("users.stopConfirm", { name: user.name }))) return;
    save({ isActive: !user.isActive });
  }

  return (
    <tr className={user.isActive ? undefined : "admin-row-off"}>
      <td data-label={t("users.name")}>
        <bdi className="admin-name">{user.name}</bdi>
        {isSelf && <span className="admin-note">{t("users.self")}</span>}
        <p role="status" className="admin-note">
          {state.message}
        </p>
        {state.error && (
          <p role="alert" className="field-error">
            {state.error}
          </p>
        )}
      </td>
      <td data-label={t("users.email")}>
        <bdi>{user.email}</bdi>
      </td>
      <td data-label={t("users.role")}>
        <select
          className="field-input"
          aria-label={`${t("users.role")}: ${user.name}`}
          value={user.role}
          disabled={locked}
          onChange={changeRole}
        >
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {t(`roles.${role}`)}
            </option>
          ))}
        </select>
      </td>
      <td data-label={t("users.status")}>
        <span>{t(user.isActive ? "users.active" : "users.inactive")}</span>
        <Button variant="text" disabled={locked} onClick={toggleActive}>
          {t(user.isActive ? "users.stop" : "users.start")}
        </Button>
      </td>
      <td data-label={t("users.specialties")}>
        {user.role === "reviewer" ? (
          <SpecialtiesCell user={user} types={types} disabled={locked} saving={state.saving} onSave={save} />
        ) : (
          "—"
        )}
      </td>
      <td data-label={t("users.joined")}>{formatDate(user.createdAt)}</td>
    </tr>
  );
}

function UsersTable({ items, types, selfId }) {
  const { t } = useSettings();
  const columns = ["name", "email", "role", "status", "specialties", "joined"];
  return (
    <table className="admin-table">
      <thead>
        <tr>
          {columns.map((column) => (
            <th scope="col" key={column}>
              {t(`users.${column}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {items.map((account) => (
          <UserRow key={account._id} account={account} types={types} isSelf={account._id === selfId} />
        ))}
      </tbody>
    </table>
  );
}

export default function Users() {
  const { t, formatNumber } = useSettings();
  const { user: me } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const filters = Object.fromEntries(FILTERS.map((name) => [name, searchParams.get(name) || ""]));
  const key = searchParams.toString();
  const users = useFetch(() => listUsers({ page, ...filters }), [key]);
  const types = useFetch(() => listDocumentTypes(), []);

  // Any filter change goes back to page 1; empty values are dropped from the URL.
  function setQuery(nextFilters, nextPage = 1) {
    const query = { page: nextPage };
    for (const [name, value] of Object.entries(nextFilters)) if (value) query[name] = value;
    setSearchParams(query);
  }

  let content;
  if (users.status === "loading" || types.status === "loading")
    content = <Skeleton rows={5} label={t("app.loading")} />;
  else if (users.status === "error") content = <ErrorState code={users.error} onRetry={users.retry} />;
  else if (types.status === "error") content = <ErrorState code={types.error} onRetry={types.retry} />;
  else if (users.data.items.length === 0) content = <EmptyState message={t("users.empty")} />;
  else {
    content = (
      <>
        <p className="admin-count">{t("users.count", { count: formatNumber(users.data.total) })}</p>
        <UsersTable key={key} items={users.data.items} types={types.data.items} selfId={me._id} />
        <Pagination
          page={users.data.page}
          limit={users.data.limit}
          total={users.data.total}
          onChange={(next) => setQuery(filters, next)}
        />
      </>
    );
  }

  return (
    <section className="page admin-page">
      <h1>{t("users.title")}</h1>
      <UserFilters key={filters.q} filters={filters} onChange={(next) => setQuery(next)} />
      {content}
    </section>
  );
}
