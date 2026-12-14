'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { FolderPlus, ImagePlus, Trash2, ExternalLink, X } from 'lucide-react';
import type { Locale } from '@/i18n/routing';
import type { MemberProject } from '@/lib/members';

const LABELS: Record<
  Locale,
  {
    sectionTitle: string;
    sectionHint: string;
    addProject: string;
    titleLabel: string;
    titlePlaceholder: string;
    roleLabel: string;
    rolePlaceholder: string;
    techLabel: string;
    techPlaceholder: string;
    urlLabel: string;
    summaryLabel: string;
    summaryPlaceholder: string;
    imagesLabel: string;
    uploadImage: string;
    uploading: string;
    saveProject: string;
    saving: string;
    deleteProject: string;
    empty: string;
    error: string;
    imageError: string;
    maxImages: string;
  }
> = {
  en: {
    sectionTitle: 'Personal Projects & Portfolio',
    sectionHint: 'Showcase prototypes, research, or past builds with screenshots so collaborators can see your work.',
    addProject: 'Add a project',
    titleLabel: 'Project title',
    titlePlaceholder: 'e.g. Solar Microgrid Controller',
    roleLabel: 'Your role',
    rolePlaceholder: 'e.g. Embedded Lead / ML Researcher',
    techLabel: 'Tech stack / methods',
    techPlaceholder: 'e.g. ESP32, Python, PyTorch, KiCad',
    urlLabel: 'Project link (GitHub / demo / paper)',
    summaryLabel: 'Summary (what you built & results)',
    summaryPlaceholder: 'Describe the problem, your solution, and measurable outcomes (min 10 chars)...',
    imagesLabel: 'Project pictures (up to 4, PNG/JPG/WEBP)',
    uploadImage: 'Upload image',
    uploading: 'Uploading...',
    saveProject: 'Publish project',
    saving: 'Publishing...',
    deleteProject: 'Remove',
    empty: 'No portfolio projects added yet.',
    error: 'Could not save project. Check title and summary (min 10 characters).',
    imageError: 'Upload failed. Use PNG, JPG, or WEBP under 4 MB.',
    maxImages: 'Maximum 4 images per project.'
  },
  fr: {
    sectionTitle: 'Projets personnels & Portfolio',
    sectionHint: 'Présentez vos prototypes, recherches ou réalisations avec des captures pour que vos partenaires découvrent votre travail.',
    addProject: 'Ajouter un projet',
    titleLabel: 'Titre du projet',
    titlePlaceholder: 'ex. Contrôleur de micro-réseau solaire',
    roleLabel: 'Votre rôle',
    rolePlaceholder: 'ex. Lead embarqué / Chercheur IA',
    techLabel: 'Technologies / méthodes',
    techPlaceholder: 'ex. ESP32, Python, PyTorch, KiCad',
    urlLabel: 'Lien du projet (GitHub / démo / article)',
    summaryLabel: 'Résumé (ce que vous avez réalisé)',
    summaryPlaceholder: 'Décrivez le problème, votre solution et les résultats (min 10 caractères)...',
    imagesLabel: 'Images du projet (max 4, PNG/JPG/WEBP)',
    uploadImage: 'Ajouter une image',
    uploading: 'Téléversement...',
    saveProject: 'Publier le projet',
    saving: 'Publication...',
    deleteProject: 'Supprimer',
    empty: 'Aucun projet ajouté pour le moment.',
    error: 'Impossible d’enregistrer le projet. Vérifiez le titre et le résumé (min 10 caractères).',
    imageError: 'Échec du téléversement. Utilisez PNG, JPG ou WEBP (< 4 Mo).',
    maxImages: 'Maximum 4 images par projet.'
  },
  ar: {
    sectionTitle: 'المشاريع الشخصية ومعرض الأعمال',
    sectionHint: 'اعرض نماذجك الأولية أو أبحاثك أو أعمالك السابقة مع صورها ليتمكن الشركاء من تقييم خبرتك قبل التعاون.',
    addProject: 'إضافة مشروع',
    titleLabel: 'عنوان المشروع',
    titlePlaceholder: 'مثال: متحكم شبكة شمسية ذكية',
    roleLabel: 'دورك في المشروع',
    rolePlaceholder: 'مثال: مطور أنظمة مدمجة / باحث ذكاء اصطناعي',
    techLabel: 'التقنيات والأدوات',
    techPlaceholder: 'مثال: ESP32, Python, PyTorch, KiCad',
    urlLabel: 'رابط المشروع (GitHub / عرض / ورقة بحثية)',
    summaryLabel: 'ملخص المشروع والنتائج',
    summaryPlaceholder: 'اشرح المشكلة والحل الذي بنيته والنتائج (10 أحرف على الأقل)...',
    imagesLabel: 'صور المشروع (حتى 4 صور، PNG/JPG/WEBP)',
    uploadImage: 'رفع صورة',
    uploading: 'جاري الرفع...',
    saveProject: 'نشر المشروع',
    saving: 'جاري النشر...',
    deleteProject: 'حذف',
    empty: 'لم تقم بإضافة أي مشاريع بعد.',
    error: 'تعذر حفظ المشروع. تأكد من العنوان والملخص (10 أحرف على الأقل).',
    imageError: 'فشل الرفع. استخدم PNG أو JPG أو WEBP بحجم أقل من 4 ميغابايت.',
    maxImages: 'الحد الأقصى 4 صور لكل مشروع.'
  }
};

export function MemberProjectsManager({ initialProjects }: { initialProjects: MemberProject[] }) {
  const locale = useLocale() as Locale;
  const l = LABELS[locale] ?? LABELS.en;

  const [projects, setProjects] = useState<MemberProject[]>(initialProjects);
  const [title, setTitle] = useState('');
  const [roleInProject, setRoleInProject] = useState('');
  const [techStack, setTechStack] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    if (images.length >= 4) {
      setError(l.maxImages);
      return;
    }
    setUploadingImg(true);
    setError(null);
    try {
      const next: string[] = [];
      for (const file of Array.from(files).slice(0, 4 - images.length)) {
        const fd = new FormData();
        fd.append('kind', 'project_image');
        fd.append('file', file);
        const res = await fetch('/api/me/upload', { method: 'POST', body: fd });
        if (!res.ok) {
          setError(l.imageError);
          break;
        }
        const data = (await res.json()) as { url: string };
        next.push(data.url);
      }
      if (next.length > 0) {
        setImages((prev) => [...prev, ...next].slice(0, 4));
      }
    } catch {
      setError(l.imageError);
    } finally {
      setUploadingImg(false);
      event.target.value = '';
    }
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/me/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          summary,
          roleInProject,
          techStack,
          projectUrl,
          images
        })
      });
      if (!res.ok) {
        setError(l.error);
        return;
      }
      const data = (await res.json()) as { project: MemberProject };
      setProjects((prev) => [data.project, ...prev]);
      setTitle('');
      setRoleInProject('');
      setTechStack('');
      setProjectUrl('');
      setSummary('');
      setImages([]);
    } catch {
      setError(l.error);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(projectId: string) {
    const res = await fetch(`/api/me/projects?id=${encodeURIComponent(projectId)}`, {
      method: 'DELETE'
    });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
    }
  }

  const inputClass =
    'ring-focus mt-1 w-full rounded-lg bg-paper/75 px-3 py-2 text-sm text-ink placeholder:text-ink/35';
  const labelClass = 'block text-xs font-medium text-ink/55';

  return (
    <section className="mt-12 max-w-3xl">
      <div className="flex items-center gap-2">
        <FolderPlus size={18} className="text-accent" aria-hidden />
        <h2 className="text-lg font-semibold text-ink">{l.sectionTitle}</h2>
      </div>
      <p className="mt-1 text-sm text-ink/65">{l.sectionHint}</p>

      <form onSubmit={handleCreate} className="mt-5 rounded-2xl bg-surface p-5 space-y-4">
        <p className="text-sm font-medium text-ink">{l.addProject}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            {l.titleLabel}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              minLength={2}
              maxLength={120}
              placeholder={l.titlePlaceholder}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            {l.roleLabel}
            <input
              value={roleInProject}
              onChange={(e) => setRoleInProject(e.target.value)}
              maxLength={100}
              placeholder={l.rolePlaceholder}
              className={inputClass}
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            {l.techLabel}
            <input
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              maxLength={240}
              placeholder={l.techPlaceholder}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            {l.urlLabel}
            <input
              type="url"
              value={projectUrl}
              onChange={(e) => setProjectUrl(e.target.value)}
              maxLength={300}
              placeholder="https://..."
              className={inputClass}
            />
          </label>
        </div>

        <label className={labelClass}>
          {l.summaryLabel}
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            required
            minLength={10}
            maxLength={1500}
            rows={3}
            placeholder={l.summaryPlaceholder}
            className={inputClass}
          />
        </label>

        <div>
          <span className={labelClass}>{l.imagesLabel}</span>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            {images.map((url, idx) => (
              <div key={url} className="relative h-20 w-28 overflow-hidden rounded-xl bg-paper/75">
                <img src={url} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="Remove image"
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-paper/90 text-ink hover:text-red-500"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {images.length < 4 && (
              <label className="ring-focus inline-flex h-20 cursor-pointer items-center gap-2 rounded-xl bg-paper/75 px-4 text-xs font-medium text-ink/75 hover:bg-paper hover:text-ink">
                <ImagePlus size={16} className="text-accent" aria-hidden />
                <span>{uploadingImg ? l.uploading : l.uploadImage}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  disabled={uploadingImg}
                  onChange={handleImageUpload}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving || uploadingImg}
            className="ring-focus rounded-lg bg-accent px-4 py-2 text-sm font-medium text-paper hover:bg-accent/90 disabled:opacity-60"
          >
            {saving ? l.saving : l.saveProject}
          </button>
          {error && <span className="text-xs text-red-500">{error}</span>}
        </div>
      </form>

      {projects.length === 0 ? (
        <p className="mt-4 text-sm text-ink/55">{l.empty}</p>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {projects.map((proj) => (
            <li key={proj.id} className="card-soft flex flex-col justify-between p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold text-ink">{proj.title}</h3>
                  <button
                    type="button"
                    onClick={() => handleDelete(proj.id)}
                    className="ring-focus inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-ink/50 hover:bg-paper/70 hover:text-red-500"
                  >
                    <Trash2 size={13} aria-hidden />
                    {l.deleteProject}
                  </button>
                </div>
                {proj.roleInProject && (
                  <p className="mt-0.5 text-xs font-medium text-accent">{proj.roleInProject}</p>
                )}
                <p className="mt-2 text-sm leading-5 text-ink/70">{proj.summary}</p>
                {proj.techStack && (
                  <p className="mt-2 font-mono text-[11px] text-ink/50">{proj.techStack}</p>
                )}
                {proj.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {proj.images.map((img) => (
                      <a
                        key={img}
                        href={img}
                        target="_blank"
                        rel="noreferrer"
                        className="block overflow-hidden rounded-lg bg-paper/70"
                      >
                        <img src={img} alt={proj.title} className="h-24 w-full object-cover" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
              {proj.projectUrl && (
                <a
                  href={proj.projectUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-signal hover:underline"
                >
                  <ExternalLink size={12} aria-hidden />
                  {proj.projectUrl}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
