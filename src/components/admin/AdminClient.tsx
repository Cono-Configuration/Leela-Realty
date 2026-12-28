'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ExternalLink,
  ImagePlus,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type {
  BhkOption,
  Enquiry,
  EnquiryStatus,
  Project,
  ProjectStatus,
  ProjectType,
} from '@/types/project';
import './Admin.css';

const BHK_CHOICES: { value: BhkOption; label: string }[] = [
  { value: '1', label: '1 BHK' },
  { value: '2', label: '2 BHK' },
  { value: '3', label: '3 BHK' },
  { value: 'shop', label: 'Shops' },
];

export function AdminLoginClient() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        setError(data.error || 'Invalid credentials.');
        return;
      }

      router.refresh();
    } catch {
      setError('Network error while logging in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-wrap">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <span className="admin-login-logo">
            <img src="/logo-mark.png" alt="Leela Realty logo" />
          </span>
          <div>
            <h1>Owner Login</h1>
            <p className="admin-login-sub">Leela Realty Admin Panel</p>
          </div>
        </div>

        {error && (
          <div className="admin-alert admin-alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-field">
            <label htmlFor="admin-username">Username</label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button type="submit" disabled={loading} style={{ width: '100%' }}>
            {loading ? 'Signing in...' : 'Login'}
          </Button>
        </form>

        <Link href="/" className="admin-back-link">
          Back to Website
        </Link>
      </div>
    </div>
  );
}

interface ProjectFormState {
  id: number | null;
  name: string;
  area: string;
  type: ProjectType;
  bhk: BhkOption[];
  homes: string;
  builder: string;
  description: string;
  rera: string;
  qrImage: string;
  photos: string[];
  coverPhoto: string;
  status: ProjectStatus;
  tag: string;
}

const EMPTY_FORM: ProjectFormState = {
  id: null,
  name: '',
  area: '',
  type: 'Residential',
  bhk: ['2'],
  homes: '',
  builder: '',
  description: '',
  rera: '',
  qrImage: '',
  photos: [],
  coverPhoto: '',
  status: 'Available',
  tag: 'Residential',
};

function projectToForm(project: Project): ProjectFormState {
  return {
    id: project.id,
    name: project.name,
    area: project.area,
    type: project.type,
    bhk: project.bhk,
    homes: project.homes,
    builder: project.builder,
    description: project.description,
    rera: project.rera ?? '',
    qrImage: project.qrImage ?? '',
    photos: project.photos,
    coverPhoto: project.coverPhoto ?? project.photos[0] ?? '',
    status: project.status,
    tag: project.tag,
  };
}

function formatDateDisplay(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboardClient({
  username,
  initialProjects,
  initialEnquiries,
  initialDbError,
}: {
  username: string;
  initialProjects: Project[];
  initialEnquiries: Enquiry[];
  initialDbError?: string | null;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'projects' | 'enquiries'>('projects');
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialEnquiries);
  const [enquiryFilter, setEnquiryFilter] = useState<'All' | EnquiryStatus>('All');

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [savingProject, setSavingProject] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [uploadingQr, setUploadingQr] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(initialDbError ?? null);
  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);

  const [confirmState, setConfirmState] = useState<
    | { kind: 'project'; project: Project }
    | { kind: 'enquiry'; enquiry: Enquiry }
    | null
  >(null);
  const [deleting, setDeleting] = useState(false);

  const newEnquiriesCount = enquiries.filter((e) => e.status === 'New').length;

  const filteredEnquiries = enquiries.filter((e) =>
    enquiryFilter === 'All' ? true : e.status === enquiryFilter
  );

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.refresh();
  };

  const openNewProjectForm = () => {
    setBannerError(null);
    setBannerSuccess(null);
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEditProjectForm = (project: Project) => {
    setBannerError(null);
    setBannerSuccess(null);
    setForm(projectToForm(project));
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleBhkOption = (opt: BhkOption) => {
    setForm((prev) => {
      const exists = prev.bhk.includes(opt);
      const next = exists ? prev.bhk.filter((v) => v !== opt) : [...prev.bhk, opt];
      return { ...prev, bhk: next };
    });
  };

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setBannerError(null);
    setUploadingPhotos(true);
    try {
      const fd = new FormData();
      fd.append('folder', 'projects');
      for (const file of Array.from(fileList)) {
        fd.append('files', file);
      }

      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { urls?: string[]; error?: string };
      if (!res.ok || !data.urls) {
        setBannerError(data.error || 'Could not upload project photos.');
        return;
      }

      setForm((prev) => {
        const merged = [...prev.photos, ...data.urls!];
        return {
          ...prev,
          photos: merged,
          coverPhoto: prev.coverPhoto || merged[0] || '',
        };
      });
    } catch {
      setBannerError('Upload failed. Please try again.');
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const handleQrUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setBannerError(null);
    setUploadingQr(true);
    try {
      const fd = new FormData();
      fd.append('folder', 'qr');
      fd.append('file', file);

      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { urls?: string[]; error?: string };
      if (!res.ok || !data.urls?.[0]) {
        setBannerError(data.error || 'Could not upload QR image.');
        return;
      }

      setForm((prev) => ({ ...prev, qrImage: data.urls![0] }));
    } catch {
      setBannerError('QR upload failed. Please try again.');
    } finally {
      setUploadingQr(false);
      e.target.value = '';
    }
  };

  const handleRemoveFormPhoto = (photoUrl: string) => {
    setForm((prev) => {
      const remaining = prev.photos.filter((p) => p !== photoUrl);
      const nextCover =
        prev.coverPhoto === photoUrl ? remaining[0] ?? '' : prev.coverPhoto;
      return {
        ...prev,
        photos: remaining,
        coverPhoto: nextCover,
      };
    });
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setBannerError(null);
    setBannerSuccess(null);

    if (form.bhk.length === 0) {
      setBannerError('Please select at least one BHK option or Shops.');
      return;
    }

    setSavingProject(true);
    try {
      const endpoint = form.id ? `/api/admin/projects/${form.id}` : '/api/admin/projects';
      const method = form.id ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          area: form.area,
          type: form.type,
          bhk: form.bhk,
          homes: form.homes,
          builder: form.builder,
          description: form.description,
          rera: form.rera || null,
          qrImage: form.qrImage || null,
          photos: form.photos,
          coverPhoto: form.coverPhoto || form.photos[0] || null,
          status: form.status,
          tag: form.tag,
        }),
      });

      const data = (await res.json()) as { project?: Project; error?: string };
      if (!res.ok || !data.project) {
        setBannerError(data.error || 'Could not save project.');
        return;
      }

      if (form.id) {
        setProjects((prev) =>
          prev.map((item) => (item.id === data.project!.id ? data.project! : item))
        );
        setBannerSuccess(`Updated "${data.project.name}".`);
      } else {
        setProjects((prev) => [...prev, data.project!]);
        setBannerSuccess(`Added "${data.project.name}".`);
      }

      setEditorOpen(false);
      setForm(EMPTY_FORM);
    } catch {
      setBannerError('Network error while saving project.');
    } finally {
      setSavingProject(false);
    }
  };

  const handleToggleProjectStatus = async (project: Project) => {
    setBannerError(null);
    const nextStatus: ProjectStatus = project.status === 'Sold Out' ? 'Available' : 'Sold Out';

    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = (await res.json()) as { project?: Project; error?: string };
      if (!res.ok || !data.project) {
        setBannerError(data.error || 'Failed to update project status.');
        return;
      }

      setProjects((prev) =>
        prev.map((item) => (item.id === data.project!.id ? data.project! : item))
      );
      setBannerSuccess(`"${data.project.name}" marked as ${data.project.status}.`);
    } catch {
      setBannerError('Network error updating status.');
    }
  };

  const handleToggleEnquiryStatus = async (enquiry: Enquiry) => {
    setBannerError(null);
    const nextStatus: EnquiryStatus = enquiry.status === 'New' ? 'Contacted' : 'New';

    try {
      const res = await fetch(`/api/admin/enquiries/${enquiry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await res.json()) as { enquiry?: Enquiry; error?: string };
      if (!res.ok || !data.enquiry) {
        setBannerError(data.error || 'Failed to update enquiry.');
        return;
      }
      setEnquiries((prev) =>
        prev.map((item) => (item.id === data.enquiry!.id ? data.enquiry! : item))
      );
    } catch {
      setBannerError('Network error updating enquiry.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    setBannerError(null);
    setBannerSuccess(null);

    try {
      if (confirmState.kind === 'project') {
        const res = await fetch(`/api/admin/projects/${confirmState.project.id}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setBannerError(data.error || 'Could not delete project.');
          return;
        }
        setProjects((prev) => prev.filter((p) => p.id !== confirmState.project.id));
        if (form.id === confirmState.project.id) {
          setEditorOpen(false);
          setForm(EMPTY_FORM);
        }
        setBannerSuccess(`Deleted "${confirmState.project.name}" and its uploaded files.`);
      } else {
        const res = await fetch(`/api/admin/enquiries/${confirmState.enquiry.id}`, {
          method: 'DELETE',
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setBannerError(data.error || 'Could not delete enquiry.');
          return;
        }
        setEnquiries((prev) => prev.filter((item) => item.id !== confirmState.enquiry.id));
        setBannerSuccess(`Deleted enquiry from "${confirmState.enquiry.name}".`);
      }
      setConfirmState(null);
    } catch {
      setBannerError('Network error during deletion.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <div className="admin-topbar-brand">
            <span className="admin-login-logo">
              <img src="/logo-mark.png" alt="Leela Realty logo" />
            </span>
            <div>
              <h1>Leela Realty Admin</h1>
              <span className="admin-topbar-user">Signed in as {username}</span>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <Link href="/projects" className="admin-top-btn">
              <ExternalLink size={15} aria-hidden="true" />
              <span>View Site</span>
            </Link>
            <button type="button" className="admin-top-btn" onClick={handleLogout}>
              <LogOut size={15} aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="admin-main">
        {bannerError && (
          <div className="admin-alert admin-alert-error" role="alert">
            {bannerError}
          </div>
        )}
        {bannerSuccess && (
          <div className="admin-alert admin-alert-success" role="status">
            {bannerSuccess}
          </div>
        )}

        <div className="admin-tabs-row">
          <div className="admin-tabs" role="tablist" aria-label="Admin sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'projects'}
              className={`admin-tab-btn ${activeTab === 'projects' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('projects')}
            >
              Projects ({projects.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'enquiries'}
              className={`admin-tab-btn ${activeTab === 'enquiries' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('enquiries')}
            >
              Enquiries ({newEnquiriesCount} New)
            </button>
          </div>

          {activeTab === 'projects' && !editorOpen && (
            <Button type="button" variant="primary" onClick={openNewProjectForm}>
              <Plus size={16} aria-hidden="true" />
              <span>Add Project</span>
            </Button>
          )}
        </div>

        {activeTab === 'projects' && (
          <>
            {editorOpen && (
              <div className="admin-editor-card">
                <div className="admin-editor-header">
                  <h2>{form.id ? `Edit: ${form.name}` : 'Add New Project'}</h2>
                  <button
                    type="button"
                    className="admin-small-btn"
                    onClick={() => setEditorOpen(false)}
                    aria-label="Close project editor"
                  >
                    <X size={16} aria-hidden="true" />
                    <span>Close</span>
                  </button>
                </div>

                <form onSubmit={handleSaveProject}>
                  <div className="admin-form-grid">
                    <div className="admin-field">
                      <label htmlFor="proj-name">Project Name *</label>
                      <input
                        id="proj-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                      />
                    </div>

                    <div className="admin-field">
                      <label htmlFor="proj-area">Area / Location *</label>
                      <input
                        id="proj-area"
                        type="text"
                        required
                        placeholder="e.g. Mahim Road, Palghar West"
                        value={form.area}
                        onChange={(e) => setForm({ ...form, area: e.target.value })}
                      />
                    </div>

                    <div className="admin-field">
                      <label htmlFor="proj-type">Property Type</label>
                      <select
                        id="proj-type"
                        value={form.type}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            type: e.target.value === 'Commercial' ? 'Commercial' : 'Residential',
                          })
                        }
                      >
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                      </select>
                    </div>

                    <div className="admin-field">
                      <label htmlFor="proj-status">Status</label>
                      <select
                        id="proj-status"
                        value={form.status}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            status: e.target.value === 'Sold Out' ? 'Sold Out' : 'Available',
                          })
                        }
                      >
                        <option value="Available">Available</option>
                        <option value="Sold Out">Sold Out</option>
                      </select>
                    </div>

                    <div className="admin-field admin-form-full">
                      <label>BHK Options and/or Shops *</label>
                      <div className="admin-bhk-options">
                        {BHK_CHOICES.map((opt) => {
                          const selected = form.bhk.includes(opt.value);
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              className={`admin-bhk-chip ${selected ? 'is-selected' : ''}`}
                              onClick={() => toggleBhkOption(opt.value)}
                              aria-pressed={selected}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="admin-field">
                      <label htmlFor="proj-homes">Configurations Display Text (Optional)</label>
                      <input
                        id="proj-homes"
                        type="text"
                        placeholder="Auto-generated if left blank"
                        value={form.homes}
                        onChange={(e) => setForm({ ...form, homes: e.target.value })}
                      />
                    </div>

                    <div className="admin-field">
                      <label htmlFor="proj-builder">Builder (Optional)</label>
                      <input
                        id="proj-builder"
                        type="text"
                        placeholder="Developer / Builder name"
                        value={form.builder}
                        onChange={(e) => setForm({ ...form, builder: e.target.value })}
                      />
                    </div>

                    <div className="admin-field">
                      <label htmlFor="proj-rera">MahaRERA Number (Optional)</label>
                      <input
                        id="proj-rera"
                        type="text"
                        placeholder="e.g. P99000080514"
                        value={form.rera}
                        onChange={(e) => setForm({ ...form, rera: e.target.value })}
                      />
                    </div>

                    <div className="admin-field">
                      <label htmlFor="proj-tag">Badge Label (Optional)</label>
                      <input
                        id="proj-tag"
                        type="text"
                        placeholder="e.g. Featured Residence"
                        value={form.tag}
                        onChange={(e) => setForm({ ...form, tag: e.target.value })}
                      />
                    </div>

                    <div className="admin-field admin-form-full">
                      <label htmlFor="proj-desc">Description *</label>
                      <textarea
                        id="proj-desc"
                        rows={3}
                        required
                        value={form.description}
                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                      />
                    </div>

                    <div className="admin-field admin-form-full">
                      <label>Project Photos (Converted to WebP, max 1920px wide)</label>
                      <div className="admin-upload-box">
                        <div className="admin-upload-input-row">
                          <label className="admin-small-btn" style={{ cursor: 'pointer' }}>
                            <ImagePlus size={16} aria-hidden="true" />
                            <span>{uploadingPhotos ? 'Uploading...' : 'Upload Photos'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              disabled={uploadingPhotos}
                              onChange={handlePhotoUpload}
                              style={{ display: 'none' }}
                            />
                          </label>
                          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted-light)' }}>
                            Max 10 MB per image. Choose a cover photo below.
                          </span>
                        </div>

                        {form.photos.length > 0 && (
                          <div className="admin-photos-grid">
                            {form.photos.map((photoUrl, idx) => {
                              const isCover = (form.coverPhoto || form.photos[0]) === photoUrl;
                              return (
                                <div
                                  key={`${photoUrl}-${idx}`}
                                  className={`admin-photo-tile ${isCover ? 'is-cover' : ''}`}
                                >
                                  <img src={photoUrl} alt={`Project upload ${idx + 1}`} />
                                  <div className="admin-photo-actions">
                                    <button
                                      type="button"
                                      className={isCover ? 'is-cover-btn' : ''}
                                      onClick={() => setForm({ ...form, coverPhoto: photoUrl })}
                                    >
                                      {isCover ? 'Cover' : 'Set Cover'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveFormPhoto(photoUrl)}
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="admin-field admin-form-full">
                      <label>MahaRERA QR Image (Optional)</label>
                      <div className="admin-upload-box">
                        <div className="admin-upload-input-row">
                          <label className="admin-small-btn" style={{ cursor: 'pointer' }}>
                            <QrCode size={16} aria-hidden="true" />
                            <span>{uploadingQr ? 'Uploading...' : 'Upload QR Image'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingQr}
                              onChange={handleQrUpload}
                              style={{ display: 'none' }}
                            />
                          </label>
                          {form.qrImage && (
                            <button
                              type="button"
                              className="admin-small-btn admin-small-btn-danger"
                              onClick={() => setForm({ ...form, qrImage: '' })}
                            >
                              Remove QR
                            </button>
                          )}
                        </div>

                        {form.qrImage && (
                          <div className="admin-qr-preview">
                            <img src={form.qrImage} alt="Uploaded MahaRERA QR preview" />
                            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted-light)' }}>
                              QR image ready
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="admin-editor-footer">
                    <Button type="button" variant="outline" onClick={() => setEditorOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" disabled={savingProject}>
                      {savingProject ? 'Saving...' : form.id ? 'Save Changes' : 'Create Project'}
                    </Button>
                  </div>
                </form>
              </div>
            )}

            <div className="admin-list-grid">
              {projects.map((project) => {
                const cover = project.coverPhoto || project.photos[0] || '/images/hero.jpg';
                const isSoldOut = project.status === 'Sold Out';
                return (
                  <article key={project.id} className="admin-project-card">
                    <div className="admin-project-thumb">
                      <img src={cover} alt={project.name} />
                      <span
                        className={`admin-status-badge ${
                          isSoldOut ? 'admin-status-sold' : 'admin-status-available'
                        }`}
                      >
                        {project.status}
                      </span>
                    </div>

                    <div className="admin-project-body">
                      <h3>{project.name}</h3>
                      <p className="admin-project-meta">{project.area}</p>
                      <p className="admin-project-meta">{project.homes}</p>
                      {project.builder && (
                        <p className="admin-project-meta">Builder: {project.builder}</p>
                      )}
                      {project.rera && (
                        <p className="admin-project-meta">MahaRERA: {project.rera}</p>
                      )}

                      <div className="admin-project-pills">
                        {project.bhk.map((opt) => (
                          <span key={opt} className="admin-pill">
                            {opt === 'shop' ? 'Shops' : `${opt} BHK`}
                          </span>
                        ))}
                      </div>

                      <div className="admin-card-actions">
                        <button
                          type="button"
                          className="admin-small-btn"
                          onClick={() => openEditProjectForm(project)}
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          className="admin-small-btn"
                          onClick={() => handleToggleProjectStatus(project)}
                        >
                          <Check size={14} aria-hidden="true" />
                          <span>{isSoldOut ? 'Available' : 'Sold Out'}</span>
                        </button>
                        <button
                          type="button"
                          className="admin-small-btn admin-small-btn-danger"
                          onClick={() => setConfirmState({ kind: 'project', project })}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {activeTab === 'enquiries' && (
          <div>
            <div className="admin-bhk-options" style={{ marginBottom: '1.25rem' }}>
              {(['All', 'New', 'Contacted'] as const).map((statusOpt) => (
                <button
                  key={statusOpt}
                  type="button"
                  className={`admin-bhk-chip ${enquiryFilter === statusOpt ? 'is-selected' : ''}`}
                  onClick={() => setEnquiryFilter(statusOpt)}
                >
                  {statusOpt}
                </button>
              ))}
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="admin-editor-card">
                <p style={{ color: 'var(--text-muted-light)' }}>No enquiries found.</p>
              </div>
            ) : (
              <div className="admin-enquiries-list">
                {filteredEnquiries.map((enquiry) => (
                  <article key={enquiry.id} className="admin-enquiry-card">
                    <div className="admin-enquiry-info">
                      <div className="admin-enquiry-top">
                        <span className="admin-enquiry-name">{enquiry.name}</span>
                        <span
                          className={`admin-enquiry-badge ${
                            enquiry.status === 'New' ? 'is-new' : 'is-contacted'
                          }`}
                        >
                          {enquiry.status}
                        </span>
                      </div>
                      <a href={`tel:${enquiry.phone}`} className="admin-enquiry-phone">
                        {enquiry.phone}
                      </a>
                      <span className="admin-enquiry-meta">
                        {enquiry.projectName ? `Project: ${enquiry.projectName}` : 'Contact Page / General'} •{' '}
                        {formatDateDisplay(enquiry.createdAt)}
                      </span>
                    </div>

                    <div className="admin-enquiry-actions">
                      <button
                        type="button"
                        className="admin-small-btn"
                        onClick={() => handleToggleEnquiryStatus(enquiry)}
                      >
                        <Check size={14} aria-hidden="true" />
                        <span>
                          {enquiry.status === 'New' ? 'Mark Contacted' : 'Mark New'}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="admin-small-btn admin-small-btn-danger"
                        onClick={() => setConfirmState({ kind: 'enquiry', enquiry })}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {confirmState && (
        <div className="admin-confirm-overlay" role="dialog" aria-modal="true" aria-label="Confirm deletion">
          <div className="admin-confirm-box">
            <h3>Are you sure?</h3>
            <p>
              {confirmState.kind === 'project'
                ? `This will permanently delete "${confirmState.project.name}" and remove any uploaded photos and QR image files from storage.`
                : `This will permanently delete the enquiry from "${confirmState.enquiry.name}".`}
            </p>
            <div className="admin-confirm-actions">
              <Button
                type="button"
                variant="outline"
                disabled={deleting}
                onClick={() => setConfirmState(null)}
              >
                Cancel
              </Button>
              <button
                type="button"
                className="admin-small-btn admin-small-btn-danger"
                style={{ padding: '0.65rem 1.25rem' }}
                disabled={deleting}
                onClick={handleConfirmDelete}
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
