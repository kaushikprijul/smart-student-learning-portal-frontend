import { useEffect, useState } from "react";
import {
    Building2,
    GraduationCap,
    BookOpen,
    Layers3,
    Plus,
    Pencil,
    Trash2,
    X,
    ArrowLeft,
    ChevronRight,
} from "lucide-react";
import MainLayout from "../layouts/MainLayout";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const initialForms = {
    departments: { name: "", department_code: "" },
    programmes: {
        department: "",
        name: "",
        programme_code: "",
        duration_semesters: "",
    },
    semesters: {
        programme: "",
        name: "",
        semester_number: "",
        academic_year: "",
    },
    subjects: {
        semester: "",
        name: "",
        subject_code: "",
        description: "",
    },
};

const fieldDefinitions = {
    departments: [
        { name: "name", label: "Department Name", placeholder: "e.g. Computer Science" },
        { name: "department_code", label: "Department Code", placeholder: "e.g. CSE" },
    ],
    programmes: [
        { name: "department", label: "Department", type: "select", source: "departments" },
        { name: "name", label: "Programme Name", placeholder: "e.g. M.Tech Computer Science" },
        { name: "programme_code", label: "Programme Code", placeholder: "e.g. MTECH-CSE" },
        { name: "duration_semesters", label: "Duration (Semesters)", type: "number", placeholder: "e.g. 4" },
    ],
    semesters: [
        { name: "programme", label: "Programme", type: "select", source: "programmes" },
        { name: "name", label: "Semester Name", placeholder: "e.g. Semester 1" },
        { name: "semester_number", label: "Semester Number", type: "number", placeholder: "e.g. 1" },
        { name: "academic_year", label: "Academic Year", placeholder: "e.g. 2026-2027" },
    ],
    subjects: [
        { name: "semester", label: "Semester", type: "select", source: "semesters" },
        { name: "name", label: "Subject Name", placeholder: "e.g. Machine Learning" },
        { name: "subject_code", label: "Subject Code", placeholder: "e.g. CS501" },
        { name: "description", label: "Description", type: "textarea", placeholder: "Enter subject details..." },
    ],
};

const sectionDetails = {
    departments: { title: "Department", plural: "Departments", icon: Building2 },
    programmes: { title: "Programme", plural: "Programmes", icon: GraduationCap },
    semesters: { title: "Semester", plural: "Semesters", icon: Layers3 },
    subjects: { title: "Subject", plural: "Subjects", icon: BookOpen },
};

function Academics() {
    const { user } = useAuth();
    const canManage = user?.is_admin || user?.is_staff;

    const [departments, setDepartments] = useState([]);
    const [programmes, setProgrammes] = useState([]);
    const [semesters, setSemesters] = useState([]);
    const [subjects, setSubjects] = useState([]);

    const [selectedDepartment, setSelectedDepartment] = useState(null);
    const [forms, setForms] = useState(initialForms);
    const [modal, setModal] = useState(null);
    const [editing, setEditing] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const dataSources = {
        departments,
        programmes,
        semesters,
        subjects,
    };

    const getList = (response) =>
        Array.isArray(response.data)
            ? response.data
            : response.data.results || [];

    const formatError = (err) => {
        const responseData = err.response?.data;

        if (responseData && typeof responseData === "object") {
            return Object.entries(responseData)
                .map(([field, message]) =>
                    `${field}: ${
                        Array.isArray(message)
                            ? message.join(", ")
                            : message
                    }`
                )
                .join(" | ");
        }

        return "Something went wrong. Please try again.";
    };

    const fetchAcademicData = async () => {
        try {
            const [
                departmentResponse,
                programmeResponse,
                semesterResponse,
                subjectResponse,
            ] = await Promise.all([
                api.get("/academics/departments/"),
                api.get("/academics/programmes/"),
                api.get("/academics/semesters/"),
                api.get("/academics/subjects/"),
            ]);

            setDepartments(getList(departmentResponse));
            setProgrammes(getList(programmeResponse));
            setSemesters(getList(semesterResponse));
            setSubjects(getList(subjectResponse));
        } catch (err) {
            setError("Unable to load academic information.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAcademicData();
    }, []);

    const preparePayload = (section, values) => {
        const payload = { ...values };

        const relationField = {
            programmes: "department",
            semesters: "programme",
            subjects: "semester",
        }[section];

        if (relationField) {
            payload[relationField] = Number(payload[relationField]);
        }

        if (section === "programmes") {
            payload.duration_semesters = Number(payload.duration_semesters);
        }

        if (section === "semesters") {
            payload.semester_number = Number(payload.semester_number);
        }

        return payload;
    };

    const openCreate = (section, defaults = {}) => {
        setEditing(null);

        setForms((previous) => ({
            ...previous,
            [section]: {
                ...initialForms[section],
                ...defaults,
            },
        }));

        setModal(section);
        setError("");
        setSuccess("");
    };

    const handleEdit = (section, item) => {
        const values = {};

        fieldDefinitions[section].forEach((field) => {
            values[field.name] = item[field.name] ?? "";
        });

        setEditing({
            section,
            id: item.id,
            values,
        });

        setModal(section);
        setError("");
        setSuccess("");
    };

    const handleFieldChange = (section, field, value) => {
        if (editing) {
            setEditing((previous) => ({
                ...previous,
                values: {
                    ...previous.values,
                    [field]: value,
                },
            }));
        } else {
            setForms((previous) => ({
                ...previous,
                [section]: {
                    ...previous[section],
                    [field]: value,
                },
            }));
        }
    };

    const handleSave = async (event) => {
        event.preventDefault();

        const section = modal;
        const values = editing
            ? editing.values
            : forms[section];

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const payload = preparePayload(section, values);

            if (editing) {
                await api.patch(
                    `/academics/${section}/${editing.id}/`,
                    payload
                );
            } else {
                await api.post(
                    `/academics/${section}/`,
                    payload
                );
            }

            setModal(null);
            setEditing(null);

            setSuccess(
                `${sectionDetails[section].title} ${
                    editing ? "updated" : "added"
                } successfully.`
            );

            await fetchAcademicData();
        } catch (err) {
            setError(formatError(err));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (section, item) => {
        const warnings = {
            departments:
                "Deleting this department may also delete its programmes, semesters and subjects.",
            programmes:
                "Deleting this programme may also delete its semesters and subjects.",
            semesters:
                "Deleting this semester may also delete its subjects.",
            subjects:
                "This will permanently delete this subject.",
        };

        const confirmed = window.confirm(
            `Are you sure you want to delete "${item.name}"?\n\n${warnings[section]}`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await api.delete(
                `/academics/${section}/${item.id}/`
            );

            setSuccess(
                `${sectionDetails[section].title} deleted successfully.`
            );

            await fetchAcademicData();
        } catch (err) {
            setError(formatError(err));
        }
    };

    const renderFields = (section) => {
        const values = editing
            ? editing.values
            : forms[section];

        return fieldDefinitions[section].map((field) => (
            <div className="academic-form-field" key={field.name}>
                <label>{field.label}</label>

                {field.type === "select" ? (
                    <select
                        value={values[field.name]}
                        onChange={(event) =>
                            handleFieldChange(
                                section,
                                field.name,
                                event.target.value
                            )
                        }
                        required
                    >
                        <option value="">
                            Select {field.label}
                        </option>

                        {(dataSources[field.source] || []).map((option) => (
                            <option key={option.id} value={option.id}>
                                {option.name}
                            </option>
                        ))}
                    </select>
                ) : field.type === "textarea" ? (
                    <textarea
                        rows={3}
                        placeholder={field.placeholder}
                        value={values[field.name]}
                        onChange={(event) =>
                            handleFieldChange(
                                section,
                                field.name,
                                event.target.value
                            )
                        }
                    />
                ) : (
                    <input
                        type={field.type || "text"}
                        min={field.type === "number" ? 1 : undefined}
                        placeholder={field.placeholder}
                        value={values[field.name]}
                        onChange={(event) =>
                            handleFieldChange(
                                section,
                                field.name,
                                event.target.value
                            )
                        }
                        required
                    />
                )}
            </div>
        ));
    };

    const getDepartmentProgrammes = (departmentId) =>
        programmes.filter(
            (programme) =>
                String(programme.department) === String(departmentId)
        );

    const getProgrammeSemesters = (programmeId) =>
        semesters
            .filter(
                (semester) =>
                    String(semester.programme) === String(programmeId)
            )
            .sort(
                (a, b) =>
                    Number(a.semester_number) -
                    Number(b.semester_number)
            );

    const getSemesterSubjects = (semesterId) =>
        subjects.filter(
            (subject) =>
                String(subject.semester) === String(semesterId)
        );

    const selectedProgrammes = selectedDepartment
        ? getDepartmentProgrammes(selectedDepartment.id)
        : [];

    return (
        <MainLayout>
            <div className="page-heading academic-page-heading">
                <div>
                    <h1>
                        Academic Overview<span>.</span>
                    </h1>
                    <p>
                        A clear view of your institution's academic structure.
                    </p>
                </div>

                {canManage && (
                    <button
                        className="academic-primary-button"
                        onClick={() => openCreate("departments")}
                    >
                        <Plus size={17} />
                        Add Department
                    </button>
                )}
            </div>

            {error && !modal && (
                <p className="academic-feedback error">{error}</p>
            )}

            {success && (
                <p className="academic-feedback success">{success}</p>
            )}

            {loading ? (
                <p className="resource-message">
                    Loading academic information...
                </p>
            ) : (
                <>
                    <div className="academic-stat-grid">
                        {Object.entries(sectionDetails).map(([key, detail]) => {
                            const Icon = detail.icon;

                            return (
                                <div className="academic-stat-card" key={key}>
                                    <div className="academic-stat-icon">
                                        <Icon size={21} />
                                    </div>

                                    <div>
                                        <span>{detail.plural}</span>
                                        <strong>
                                            {dataSources[key].length}
                                        </strong>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {selectedDepartment ? (
                        <section className="academic-department-view">
                            <button
                                className="academic-back-button"
                                onClick={() => setSelectedDepartment(null)}
                            >
                                <ArrowLeft size={16} />
                                All Departments
                            </button>

                            <div className="academic-detail-heading">
                                <div className="academic-detail-icon">
                                    <Building2 size={24} />
                                </div>

                                <div>
                                    <h2>{selectedDepartment.name}</h2>
                                    <p>
                                        {selectedDepartment.department_code ||
                                            "Academic Department"}
                                    </p>
                                </div>

                                {canManage && (
                                    <div className="academic-heading-actions">
                                        <button
                                            title="Edit department"
                                            onClick={() =>
                                                handleEdit(
                                                    "departments",
                                                    selectedDepartment
                                                )
                                            }
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            title="Delete department"
                                            className="danger"
                                            onClick={() =>
                                                handleDelete(
                                                    "departments",
                                                    selectedDepartment
                                                )
                                            }
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="academic-section-heading">
                                <div>
                                    <h3>Programmes</h3>
                                    <p>
                                        {selectedProgrammes.length} programme
                                        {selectedProgrammes.length === 1
                                            ? ""
                                            : "s"}{" "}
                                        in this department
                                    </p>
                                </div>

                                {canManage && (
                                    <button
                                        className="academic-outline-button"
                                        onClick={() =>
                                            openCreate("programmes", {
                                                department: String(
                                                    selectedDepartment.id
                                                ),
                                            })
                                        }
                                    >
                                        <Plus size={16} />
                                        Add Programme
                                    </button>
                                )}
                            </div>

                            {selectedProgrammes.length === 0 ? (
                                <div className="academic-empty-panel">
                                    No programmes have been added to this
                                    department yet.
                                </div>
                            ) : (
                                selectedProgrammes.map((programme) => {
                                    const programmeSemesters =
                                        getProgrammeSemesters(programme.id);

                                    return (
                                        <article
                                            className="academic-programme-card"
                                            key={programme.id}
                                        >
                                            <div className="academic-programme-heading">
                                                <div className="academic-inline-icon">
                                                    <GraduationCap size={19} />
                                                </div>

                                                <div className="academic-record-title">
                                                    <h4>{programme.name}</h4>
                                                    <p>
                                                        {programme.programme_code ||
                                                            "Programme"}
                                                        {programme.duration_semesters
                                                            ? ` · ${programme.duration_semesters} semesters`
                                                            : ""}
                                                    </p>
                                                </div>

                                                {canManage && (
                                                    <div className="academic-heading-actions">
                                                        <button
                                                            title="Edit programme"
                                                            onClick={() =>
                                                                handleEdit(
                                                                    "programmes",
                                                                    programme
                                                                )
                                                            }
                                                        >
                                                            <Pencil size={15} />
                                                        </button>

                                                        <button
                                                            title="Delete programme"
                                                            className="danger"
                                                            onClick={() =>
                                                                handleDelete(
                                                                    "programmes",
                                                                    programme
                                                                )
                                                            }
                                                        >
                                                            <Trash2 size={15} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="academic-section-heading nested">
                                                <div>
                                                    <h5>Semesters</h5>
                                                    <p>
                                                        {programmeSemesters.length}{" "}
                                                        semester
                                                        {programmeSemesters.length === 1
                                                            ? ""
                                                            : "s"}
                                                    </p>
                                                </div>

                                                {canManage && (
                                                    <button
                                                        className="academic-text-button"
                                                        onClick={() =>
                                                            openCreate("semesters", {
                                                                programme: String(
                                                                    programme.id
                                                                ),
                                                            })
                                                        }
                                                    >
                                                        <Plus size={15} />
                                                        Add Semester
                                                    </button>
                                                )}
                                            </div>

                                            {programmeSemesters.length === 0 ? (
                                                <p className="academic-inline-empty">
                                                    No semesters added yet.
                                                </p>
                                            ) : (
                                                <div className="academic-semester-grid">
                                                    {programmeSemesters.map(
                                                        (semester) => {
                                                            const semesterSubjects =
                                                                getSemesterSubjects(
                                                                    semester.id
                                                                );

                                                            return (
                                                                <div
                                                                    className="academic-semester-card"
                                                                    key={semester.id}
                                                                >
                                                                    <div className="academic-semester-heading">
                                                                        <div className="academic-inline-icon small">
                                                                            <Layers3 size={16} />
                                                                        </div>

                                                                        <div className="academic-record-title">
                                                                            <h5>
                                                                                {semester.name ||
                                                                                    `Semester ${semester.semester_number}`}
                                                                            </h5>
                                                                            <p>
                                                                                {semester.academic_year ||
                                                                                    `Semester ${semester.semester_number}`}
                                                                            </p>
                                                                        </div>

                                                                        {canManage && (
                                                                            <div className="academic-heading-actions compact">
                                                                                <button
                                                                                    title="Edit semester"
                                                                                    onClick={() =>
                                                                                        handleEdit(
                                                                                            "semesters",
                                                                                            semester
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    <Pencil size={14} />
                                                                                </button>

                                                                                <button
                                                                                    title="Delete semester"
                                                                                    className="danger"
                                                                                    onClick={() =>
                                                                                        handleDelete(
                                                                                            "semesters",
                                                                                            semester
                                                                                        )
                                                                                    }
                                                                                >
                                                                                    <Trash2 size={14} />
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    <div className="academic-subject-list">
                                                                        {semesterSubjects.length === 0 ? (
                                                                            <p className="academic-inline-empty">
                                                                                No subjects added.
                                                                            </p>
                                                                        ) : (
                                                                            semesterSubjects.map(
                                                                                (subject) => (
                                                                                    <div
                                                                                        className="academic-subject-row"
                                                                                        key={subject.id}
                                                                                    >
                                                                                        <BookOpen size={15} />

                                                                                        <div className="academic-record-title">
                                                                                            <strong>
                                                                                                {subject.name}
                                                                                            </strong>
                                                                                            <p>
                                                                                                {subject.subject_code ||
                                                                                                    "Subject"}
                                                                                            </p>
                                                                                        </div>

                                                                                        {canManage && (
                                                                                            <div className="academic-heading-actions compact">
                                                                                                <button
                                                                                                    title="Edit subject"
                                                                                                    onClick={() =>
                                                                                                        handleEdit(
                                                                                                            "subjects",
                                                                                                            subject
                                                                                                        )
                                                                                                    }
                                                                                                >
                                                                                                    <Pencil size={14} />
                                                                                                </button>

                                                                                                <button
                                                                                                    title="Delete subject"
                                                                                                    className="danger"
                                                                                                    onClick={() =>
                                                                                                        handleDelete(
                                                                                                            "subjects",
                                                                                                            subject
                                                                                                        )
                                                                                                    }
                                                                                                >
                                                                                                    <Trash2 size={14} />
                                                                                                </button>
                                                                                            </div>
                                                                                        )}
                                                                                    </div>
                                                                                )
                                                                            )
                                                                        )}
                                                                    </div>

                                                                    {canManage && (
                                                                        <button
                                                                            className="academic-add-subject"
                                                                            onClick={() =>
                                                                                openCreate(
                                                                                    "subjects",
                                                                                    {
                                                                                        semester: String(
                                                                                            semester.id
                                                                                        ),
                                                                                    }
                                                                                )
                                                                            }
                                                                        >
                                                                            <Plus size={14} />
                                                                            Add Subject
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            );
                                                        }
                                                    )}
                                                </div>
                                            )}
                                        </article>
                                    );
                                })
                            )}
                        </section>
                    ) : (
                        <section className="academic-departments-section">
                            <div className="academic-section-heading">
                                <div>
                                    <h2>Academic Departments</h2>
                                    <p>
                                        Select a department to view its
                                        programmes and subjects.
                                    </p>
                                </div>
                            </div>

                            {departments.length === 0 ? (
                                <div className="academic-empty-panel">
                                    No departments available yet.
                                </div>
                            ) : (
                                <div className="academic-department-grid">
                                    {departments.map((department) => {
                                        const count =
                                            getDepartmentProgrammes(
                                                department.id
                                            ).length;

                                        return (
                                            <button
                                                className="academic-department-card"
                                                key={department.id}
                                                onClick={() =>
                                                    setSelectedDepartment(
                                                        department
                                                    )
                                                }
                                            >
                                                <div className="academic-department-card-top">
                                                    <div className="academic-department-icon">
                                                        <Building2 size={22} />
                                                    </div>

                                                    <ChevronRight
                                                        size={19}
                                                        className="academic-department-arrow"
                                                    />
                                                </div>

                                                <h3>{department.name}</h3>
                                                <p>
                                                    {department.department_code ||
                                                        "Department"}
                                                </p>

                                                <div className="academic-department-meta">
                                                    <span>
                                                        {count} programme
                                                        {count === 1 ? "" : "s"}
                                                    </span>

                                                    <span>
                                                        View details
                                                        <ChevronRight size={14} />
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </section>
                    )}
                </>
            )}

            {modal && (
                <div
                    className="academic-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setModal(null);
                            setEditing(null);
                        }
                    }}
                >
                    <div className="academic-edit-modal">
                        <div className="academic-modal-header">
                            <div>
                                <h2>
                                    {editing ? "Edit" : "Add"}{" "}
                                    {sectionDetails[modal].title}
                                </h2>
                                <p>
                                    Enter the academic record details below.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="academic-modal-close"
                                onClick={() => {
                                    setModal(null);
                                    setEditing(null);
                                }}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSave}>
                            {renderFields(modal)}

                            {error && (
                                <p className="academic-feedback error">
                                    {error}
                                </p>
                            )}

                            <div className="academic-modal-actions">
                                <button
                                    type="button"
                                    className="academic-cancel-button"
                                    onClick={() => {
                                        setModal(null);
                                        setEditing(null);
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="academic-primary-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editing
                                            ? "Save Changes"
                                            : `Add ${sectionDetails[modal].title}`}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </MainLayout>
    );
}

export default Academics;