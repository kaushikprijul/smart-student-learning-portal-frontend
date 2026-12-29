import { useEffect, useState } from "react";
import {
    Search, BookOpen, Download, FileText,
    Upload, Pencil, Trash2, X
} from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Resources() {
    const { user } = useAuth();
    const canManage = user?.is_admin || user?.is_teacher;

    const [resources, setResources] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [uploading, setUploading] = useState(false);

    const [form, setForm] = useState({
        title: "",
        description: "",
        subject: "",
        file: null,
    });

    const [editingResource, setEditingResource] = useState(null);
    const [editForm, setEditForm] = useState({
        title: "",
        description: "",
        subject: "",
        file: null,
    });
    const [savingEdit, setSavingEdit] = useState(false);

    const fetchResources = async () => {
        try {
            const response = await api.get("/resources/");
            const data = response.data;
            setResources(Array.isArray(data) ? data : data.results || []);
        } catch {
            setError("Unable to load learning resources. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const fetchSubjects = async () => {
        try {
            const response = await api.get("/academics/subjects/");
            const data = response.data;
            setSubjects(Array.isArray(data) ? data : data.results || []);
        } catch {
            setError("Unable to load subjects.");
        }
    };

    useEffect(() => {
        fetchResources();
        if (canManage) fetchSubjects();
    }, [canManage]);

    const handleFormChange = (e) => {
        const { name, value, files } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: name === "file" ? files[0] : value,
        }));
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!form.file || !form.subject) {
            setError("Please select a subject and a file.");
            return;
        }

        const formData = new FormData();
        formData.append("title", form.title);
        formData.append("description", form.description);
        formData.append("subject", form.subject);
        formData.append("file", form.file);

        setUploading(true);

        try {
            await api.post("/resources/", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setSuccess("Resource uploaded successfully!");
            setForm({
                title: "",
                description: "",
                subject: "",
                file: null,
            });

            e.target.reset();
            await fetchResources();
        } catch (err) {
            const data = err.response?.data;
            const message = data
                ? Object.values(data).flat().join(" ")
                : "Unable to upload resource. Please try again.";
            setError(message);
        } finally {
            setUploading(false);
        }
    };

    const openEditModal = (resource) => {
        setError("");
        setSuccess("");
        setEditingResource(resource);
        setEditForm({
            title: resource.title || "",
            description: resource.description || "",
            subject: String(resource.subject || ""),
            file: null,
        });
    };

    const closeEditModal = () => {
        if (savingEdit) return;

        setEditingResource(null);
        setEditForm({
            title: "",
            description: "",
            subject: "",
            file: null,
        });
    };

    const handleEditChange = (e) => {
        const { name, value, files } = e.target;

        setEditForm((prev) => ({
            ...prev,
            [name]: name === "file" ? files[0] : value,
        }));
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (!editingResource) return;

        setError("");
        setSuccess("");
        setSavingEdit(true);

        try {
            const formData = new FormData();
            formData.append("title", editForm.title);
            formData.append("description", editForm.description);
            formData.append("subject", editForm.subject);

            if (editForm.file) {
                formData.append("file", editForm.file);
            }

            await api.patch(
                `/resources/${editingResource.id}/`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                }
            );

            setEditingResource(null);
            setSuccess("Resource updated successfully!");
            await fetchResources();
        } catch (err) {
            const data = err.response?.data;
            const message = data
                ? Object.values(data).flat().join(" ")
                : "Unable to update resource. Please try again.";
            setError(message);
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDelete = async (resource) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${resource.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(`/resources/${resource.id}/`);
            setSuccess("Resource deleted successfully!");
            await fetchResources();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete this resource. Please try again."
            );
        }
    };

    const handleDownload = async (resource) => {
        try {
            const response = await api.get(
                `/resources/${resource.id}/download/`,
                { responseType: "blob" }
            );

            const url = window.URL.createObjectURL(response.data);
            const link = document.createElement("a");

            link.href = url;
            link.download = resource.title;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            setError("Unable to download this resource. Please try again.");
        }
    };

    const filteredResources = resources.filter((resource) =>
        resource.title.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <MainLayout>
            <div className="page-heading">
                <div>
                    <h1>Resources<span>.</span></h1>
                    <p>Everything you need for a better learning experience.</p>
                </div>
            </div>

            {canManage && (
                <section className="resources-section upload-section">
                    <div className="resources-heading">
                        <div>
                            <h2>Upload learning material</h2>
                            <p>Add study materials for students.</p>
                        </div>
                        <Upload size={22} />
                    </div>

                    <form className="resource-upload-form" onSubmit={handleUpload}>
                        <div className="resource-form-group">
                            <label>Resource title</label>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleFormChange}
                                placeholder="Enter resource title"
                                required
                            />
                        </div>

                        <div className="resource-form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleFormChange}
                                placeholder="Enter a short description"
                            />
                        </div>

                        <div className="resource-form-group">
                            <label>Subject</label>
                            <select
                                name="subject"
                                value={form.subject}
                                onChange={handleFormChange}
                                required
                            >
                                <option value="">Select a subject</option>
                                {subjects.map((subject) => (
                                    <option key={subject.id} value={subject.id}>
                                        {subject.name || subject.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="resource-form-group">
                            <label>Choose file (PDF, DOC, DOCX, PPT, PPTX)</label>
                            <input
                                type="file"
                                name="file"
                                accept=".pdf,.doc,.docx,.ppt,.pptx"
                                onChange={handleFormChange}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="resource-upload-button"
                            disabled={uploading}
                        >
                            <Upload size={17} />
                            {uploading ? "Uploading..." : "Upload resource"}
                        </button>
                    </form>
                </section>
            )}

            {success && <p className="resource-success">{success}</p>}
            {error && <p className="resource-error">{error}</p>}

            <section className="resources-section">
                <div className="resources-heading">
                    <div>
                        <h2>Your learning library</h2>
                        <p>Useful materials to support your studies.</p>
                    </div>
                    <span className="resource-count">
                        {resources.length} resources
                    </span>
                </div>

                <div className="resource-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search learning resources..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <p className="resource-message">Loading resources...</p>
                ) : filteredResources.length === 0 ? (
                    <div className="resource-empty">
                        <BookOpen size={32} />
                        <h3>No resources found</h3>
                        <p>
                            {search
                                ? "Try searching with a different keyword."
                                : "Learning materials uploaded by your teachers will appear here."}
                        </p>
                    </div>
                ) : (
                    <div className="resource-grid">
                        {filteredResources.map((resource) => (
                            <article className="resource-card" key={resource.id}>
                                <div className="resource-card-icon">
                                    <FileText size={25} />
                                </div>

                                <span className="resource-category">
                                    LEARNING MATERIAL
                                </span>

                                <h3>{resource.title}</h3>

                                <p className="resource-description">
                                    {resource.description || "No description available."}
                                </p>

                                <div className="resource-card-footer">
                                    <span>Study resource</span>

                                    <button
                                        onClick={() => handleDownload(resource)}
                                        aria-label={`Download ${resource.title}`}
                                    >
                                        <Download size={17} />
                                        Download
                                    </button>
                                </div>

                                {canManage && (
                                    <div className="resource-manage-actions">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(resource)}
                                        >
                                            <Pencil size={15} />
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="resource-delete-button"
                                            onClick={() => handleDelete(resource)}
                                        >
                                            <Trash2 size={15} />
                                            Delete
                                        </button>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {editingResource && (
                <div className="resource-modal-overlay">
                    <div
                        className="resource-edit-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="resource-edit-title"
                    >
                        <div className="resource-modal-heading">
                            <div>
                                <h2 id="resource-edit-title">Edit resource</h2>
                                <p>Update the learning material details.</p>
                            </div>

                            <button
                                type="button"
                                className="resource-modal-close"
                                onClick={closeEditModal}
                                disabled={savingEdit}
                                aria-label="Close edit form"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit}>
                            <div className="resource-form-group">
                                <label>Resource title</label>
                                <input
                                    name="title"
                                    value={editForm.title}
                                    onChange={handleEditChange}
                                    required
                                />
                            </div>

                            <div className="resource-form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={editForm.description}
                                    onChange={handleEditChange}
                                />
                            </div>

                            <div className="resource-form-group">
                                <label>Subject</label>
                                <select
                                    name="subject"
                                    value={editForm.subject}
                                    onChange={handleEditChange}
                                    required
                                >
                                    <option value="">Select a subject</option>
                                    {subjects.map((subject) => (
                                        <option key={subject.id} value={subject.id}>
                                            {subject.name || subject.title}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="resource-form-group">
                                <label>Replace file (optional)</label>
                                <input
                                    type="file"
                                    name="file"
                                    accept=".pdf,.doc,.docx,.ppt,.pptx"
                                    onChange={handleEditChange}
                                />
                                <small>
                                    Leave empty to keep the existing file.
                                </small>
                            </div>

                            <div className="resource-modal-actions">
                                <button
                                    type="button"
                                    className="resource-cancel-button"
                                    onClick={closeEditModal}
                                    disabled={savingEdit}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="resource-upload-button"
                                    disabled={savingEdit}
                                >
                                    {savingEdit ? "Saving..." : "Save changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </MainLayout>
    );
}

export default Resources;