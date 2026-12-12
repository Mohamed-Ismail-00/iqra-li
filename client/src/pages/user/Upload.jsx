// P6-01: photos or one PDF, a preview, consent, a direct upload to Cloudinary with a status per
// file, then POST /documents. The live progress is on the document page, so a reload keeps it.
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../../context/SettingsContext";
import { createDocument, signUpload, uploadFile } from "../../api/documents";
import { checkFiles } from "../../utils/uploadRules";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field";
import Icon from "../../components/ui/Icon";
import "./Upload.css";

let nextId = 1;

function toItem(file) {
  const previewUrl = file.type.startsWith("image/") ? URL.createObjectURL(file) : null;
  return { id: nextId++, file, previewUrl, status: "waiting" };
}

function FileItem({ item, onRemove, disabled }) {
  const { t, formatNumber } = useSettings();
  const sizeMb = formatNumber(Math.round((item.file.size / (1024 * 1024)) * 10) / 10);
  return (
    <li className="upload-item">
      {item.previewUrl ? (
        <img
          className="upload-preview"
          src={item.previewUrl}
          alt={t("upload.previewAlt", { name: item.file.name })}
        />
      ) : (
        <span className="upload-preview upload-preview-pdf">{t("upload.pdf")}</span>
      )}
      <div className="upload-item-text">
        <span className="upload-item-name">{item.file.name}</span>
        <span className="upload-item-meta">
          <span>{t("upload.sizeMb", { size: sizeMb })}</span>
          <span className={`upload-status upload-status-${item.status}`}>
            {t(`upload.fileStatus.${item.status}`)}
          </span>
        </span>
      </div>
      <Button variant="text" onClick={() => onRemove(item.id)} disabled={disabled}>
        {t("upload.remove", { name: item.file.name })}
      </Button>
    </li>
  );
}

export default function Upload() {
  const { t, errorText } = useSettings();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const cameraInput = useRef(null);
  const fileInput = useRef(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Free the preview images when the page closes.
  useEffect(
    () => () => itemsRef.current.forEach((item) => item.previewUrl && URL.revokeObjectURL(item.previewUrl)),
    [],
  );

  function addFiles(event) {
    const chosen = Array.from(event.target.files);
    event.target.value = ""; // the same file can be chosen again after removing it
    const all = [...items.map((item) => item.file), ...chosen];
    const code = checkFiles(all);
    setError(code);
    if (!code) setItems([...items, ...chosen.map(toItem)]);
  }

  function removeFile(id) {
    const item = items.find((one) => one.id === id);
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    setItems(items.filter((one) => one.id !== id));
    setError(null);
  }

  function setStatus(id, status) {
    setItems((list) => list.map((item) => (item.id === id ? { ...item, status } : item)));
  }

  function firstProblem() {
    if (items.length === 0) return "NO_FILE";
    if (title.trim() === "") return "NO_TITLE";
    if (!consent) return "CONSENT_REQUIRED";
    return null;
  }

  async function uploadAll() {
    const signed = await signUpload();
    const publicIds = [];
    for (const item of items) {
      setStatus(item.id, "uploading");
      try {
        publicIds.push(await uploadFile(item.file, signed));
        setStatus(item.id, "uploaded");
      } catch (err) {
        setStatus(item.id, "failed");
        throw err;
      }
    }
    return publicIds;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const problem = firstProblem();
    setError(problem);
    if (problem) return;

    setSending(true);
    try {
      const files = await uploadAll();
      const doc = await createDocument({ title: title.trim(), files, consent: true });
      navigate(`/documents/${doc._id}`);
    } catch (err) {
      setError(err.code || "UNKNOWN");
      setSending(false);
    }
  }

  return (
    <section className="page upload">
      <h1>{t("upload.title")}</h1>
      <p className="page-intro">{t("upload.intro")}</p>
      <form className="upload-form" onSubmit={handleSubmit} noValidate>
        <div className="upload-pickers">
          <Button variant="secondary" onClick={() => cameraInput.current.click()} disabled={sending}>
            <Icon name="camera" />
            {t("upload.camera")}
          </Button>
          <Button variant="secondary" onClick={() => fileInput.current.click()} disabled={sending}>
            <Icon name="upload" />
            {t("upload.chooseFile")}
          </Button>
          <input
            ref={cameraInput}
            className="visually-hidden"
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            tabIndex={-1}
            aria-hidden="true"
            onChange={addFiles}
          />
          <input
            ref={fileInput}
            className="visually-hidden"
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            multiple
            tabIndex={-1}
            aria-hidden="true"
            onChange={addFiles}
          />
        </div>
        <p className="upload-limits">{t("upload.limits")}</p>

        {items.length > 0 && (
          <ul className="upload-list" aria-label={t("upload.listLabel")}>
            {items.map((item) => (
              <FileItem key={item.id} item={item} onRemove={removeFile} disabled={sending} />
            ))}
          </ul>
        )}

        <Field
          id="upload-title"
          label={t("upload.paperTitle")}
          hint={t("upload.paperTitleHint")}
          value={title}
          maxLength={120}
          onChange={(event) => setTitle(event.target.value)}
        />

        <div className="upload-consent">
          <input
            id="upload-consent"
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            aria-describedby="upload-consent-help"
          />
          <label htmlFor="upload-consent">{t("upload.consent")}</label>
          <p id="upload-consent-help" className="upload-consent-help">
            {t("upload.consentHelp")}
          </p>
        </div>

        {error && (
          <p className="upload-error" role="alert">
            <Icon name="high" size={18} />
            {errorText(error)}
          </p>
        )}

        <Button type="submit" loading={sending}>
          {t("upload.start")}
        </Button>
      </form>
    </section>
  );
}
