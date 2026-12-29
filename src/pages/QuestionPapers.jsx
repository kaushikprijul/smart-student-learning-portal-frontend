import { useEffect, useState } from "react";
import {
    Search, FileText, Download,
    Upload, Pencil, Trash2, X
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/questionpapers.css";

function QuestionPapers() {
    const { user } = useAuth();
    const canManage = user?.is_admin || user?.is_teacher;

    const [papers, setPapers] = useState([]);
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
        academic_year: "",
        file: null,
    });

    const [editingPaper, setEditingPaper] = useState(null);
    const [editForm, setEditForm] = useState({
        title: "",
        description: "",
        subject: "",
        academic_year: "",
        file: null,
    });
    const [savingEdit, setSavingEdit] = useState(false);

    const fetchPapers = async () => {
        try {
            const response = await api.get("/resources/question-papers/");
            const data = response.data;
            setPapers(Array.isArray(data) ? data : data.results || []);
        } catch {
            setError("Unable to load question papers. Please try again.");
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
        fetchPapers();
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
            setError("Please select a subject and a PDF file.");
            return;
        }

        const formData = new FormData();
        formData.append("title", form.title);
        formData.append("description", form.description);
        formData.append("subject", form.subject);
        formData.append("academic_year", form.academic_year);
        formData.append("file", form.file);

        setUploading(true);

        try {
            await api.post("/resources/question-papers/", formData);

            setSuccess("Question paper uploaded successfully!");
            setForm({
                title: "",
                description: "",
                subject: "",
                academic_year: "",
                file: null,
            });

            e.target.reset();
            await fetchPapers();
        } catch (err) {
            const data = err.response?.data;
            const message = data
                ? Object.values(data).flat().join(" ")
                : "Unable to upload question paper. Please try again.";
            setError(message);
        } finally {
            setUploading(false);
        }
    };

    const openEditModal = (paper) => {
        setError("");
        setSuccess("");
        setEditingPaper(paper);

        setEditForm({
            title: paper.title || "",
            description: paper.description || "",
            subject: String(paper.subject || ""),
            academic_year: paper.academic_year || "",
            file: null,
        });
    };

    const closeEditModal = () => {
        if (savingEdit) return;

        setEditingPaper(null);
        setEditForm({
            title: "",
            description: "",
            subject: "",
            academic_year: "",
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
        if (!editingPaper) return;

        setError("");
        setSuccess("");
        setSavingEdit(true);

        try {
            const formData = new FormData();
            formData.append("title", editForm.title);
            formData.append("description", editForm.description);
            formData.append("subject", editForm.subject);
            formData.append("academic_year", editForm.academic_year);

            if (editForm.file) {
                formData.append("file", editForm.file);
            }

            await api.patch(
                `/resources/question-papers/${editingPaper.id}/`,
                formData
            );

            setEditingPaper(null);
            setSuccess("Question paper updated successfully!");
            await fetchPapers();
        } catch (err) {
            const data = err.response?.data;
            const message = data
                ? Object.values(data).flat().join(" ")
                : "Unable to update question paper. Please try again.";
            setError(message);
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDelete = async (paper) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${paper.title}"? This action cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(`/resources/question-papers/${paper.id}/`);
            setSuccess("Question paper deleted successfully!");
            await fetchPapers();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Unable to delete this question paper. Please try again."
            );
        }
    };

    const handleDownload = async (paper) => {
        try {
            const response = await api.get(
                `/resources/question-papers/${paper.id}/download/`,
                { responseType: "blob" }
            );

            const url = window.URL.createObjectURL(response.data);
            const link = document.createElement("a");

            link.href = url;
            link.download = `${paper.title}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch {
            setError("Unable to download this question paper. Please try again.");
        }
    };

    const filteredPapers = papers.filter((paper) =>
        `${paper.title} ${paper.subject_name || ""} ${paper.academic_year || ""}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <MainLayout>
            <div className="question-papers-page">
                <div className="page-heading">
                    <div>
                        <h1>Previous Year Question Papers<span>.</span></h1>
                        <p>Browse and download previous year question papers to prepare for your examinations.</p>
                    </div>
                </div>

            {canManage && (
                <section className="resources-section upload-section">
                    <div className="resources-heading">
                        <div>
                            <h2>Upload question paper</h2>
                            <p>Add previous examination papers for students.</p>
                        </div>
                        <Upload size={22} />
                    </div>

                    <form className="resource-upload-form" onSubmit={handleUpload}>
                        <div className="resource-form-group">
                            <label>Question paper title</label>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleFormChange}
                                placeholder="Enter question paper title"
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
                            <label>Academic year</label>
                            <input
                                name="academic_year"
                                value={form.academic_year}
                                onChange={handleFormChange}
                                placeholder="e.g. 2024-2025"
                                required
                            />
                        </div>

                        <div className="resource-form-group">
                            <label>Choose file (PDF)</label>
                            <input
                                type="file"
                                name="file"
                                accept=".pdf,application/pdf"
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
                            {uploading ? "Uploading..." : "Upload question paper"}
                        </button>
                    </form>
                </section>
            )}

            {success && <p className="resource-success">{success}</p>}
            {error && <p className="resource-error">{error}</p>}

            <section className="resources-section">
                <div className="resources-heading">
                    <div>
                        <h2>PYQ Paper Library</h2>
                        <p>Find previous year question papers by subject and academic year.</p>
                    </div>
                    <span className="resource-count">
                        {papers.length} question papers
                    </span>
                </div>

                <div className="resource-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search question papers..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <p className="resource-message">Loading question papers...</p>
                ) : filteredPapers.length === 0 ? (
                    <div className="resource-empty">
                        <FileText size={32} />
                        <h3>No question papers found</h3>
                        <p>
                            {search
                                ? "Try searching with a different keyword."
                                : "Question papers uploaded by your teachers will appear here."}
                        </p>
                    </div>
                ) : (
                    <div className="resource-grid">
                        {filteredPapers.map((paper) => (
                            <article className="resource-card" key={paper.id}>
                                <div className="resource-card-icon">
                                    <FileText size={25} />
                                </div>

                                <span className="resource-category">
                                    PYQ PAPER
                                </span>

                                <h3>{paper.title}</h3>

                                <p className="resource-description">
                                    {paper.description || "No description available."}
                                </p>

                                <div className="resource-card-footer">
                                    <span>
                                        {paper.subject_name || "Subject"} · {paper.academic_year}
                                    </span>

                                    <button
                                        onClick={() => handleDownload(paper)}
                                        aria-label={`Download ${paper.title}`}
                                    >
                                        <Download size={17} />
                                        Download
                                    </button>
                                </div>

                                {canManage && (
                                    <div className="resource-manage-actions">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(paper)}
                                        >
                                            <Pencil size={15} />
                                            Edit
                                        </button>

                                        <button
                                            type="button"
                                            className="resource-delete-button"
                                            onClick={() => handleDelete(paper)}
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

            {editingPaper && (
                <div className="resource-modal-overlay">
                    <div
                        className="resource-edit-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="question-paper-edit-title"
                    >
                        <div className="resource-modal-heading">
                            <div>
                                <h2 id="question-paper-edit-title">Edit question paper</h2>
                                <p>Update the examination paper details.</p>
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
                                <label>Question paper title</label>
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
                                <label>Academic year</label>
                                <input
                                    name="academic_year"
                                    value={editForm.academic_year}
                                    onChange={handleEditChange}
                                    placeholder="e.g. 2024-2025"
                                    required
                                />
                            </div>

                            <div className="resource-form-group">
                                <label>Replace file (optional)</label>
                                <input
                                    type="file"
                                    name="file"
                                    accept=".pdf,application/pdf"
                                    onChange={handleEditChange}
                                />
                                <small>Leave empty to keep the existing file.</small>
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
        </div>
    </MainLayout>
    );
}

export default QuestionPapers;