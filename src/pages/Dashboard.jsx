import { useEffect, useState } from "react";
import {
    BookOpen,
    GraduationCap,
    Download,
    Building2,
    ArrowUpRight,
    FileText,
} from "lucide-react";

import { Link } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { user } = useAuth();

    const isAdmin = user?.is_admin;
    const isTeacher = user?.is_teacher;
    const isStaff = isAdmin || isTeacher;

    const [statistics, setStatistics] = useState(null);
    const [recentResources, setRecentResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchDashboard = async () => {
            setLoading(true);
            setError("");

            try {
                const resourcesPromise = api.get("/resources/");

                if (isStaff) {
                    const [analyticsResponse, resourcesResponse] =
                        await Promise.all([
                            api.get("/analytics/dashboard/"),
                            resourcesPromise,
                        ]);

                    setStatistics(analyticsResponse.data);

                    const data = resourcesResponse.data;
                    const resourceList = Array.isArray(data)
                        ? data
                        : data.results || [];

                    setRecentResources(resourceList);
                } else {
                    const [
                        resourcesResponse,
                        subjectsResponse,
                        departmentsResponse,
                    ] = await Promise.all([
                        resourcesPromise,
                        api.get("/academics/subjects/"),
                        api.get("/academics/departments/"),
                    ]);

                    const getList = (data) =>
                        Array.isArray(data) ? data : data.results || [];

                    const resourceList = getList(resourcesResponse.data);

                    setStatistics({
                        total_resources: resourceList.length,
                        total_subjects: getList(subjectsResponse.data).length,
                        total_departments: getList(departmentsResponse.data).length,
                    });

                    setRecentResources(resourceList);
                }
            } catch (err) {
                setError("Unable to load dashboard information.");
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, [isStaff]);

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

    const cards = isStaff
        ? [
            {
                title: "Total Students",
                value: statistics?.total_students,
                description: "Registered student accounts",
                icon: GraduationCap,
            },
            {
                title: "Learning Resources",
                value: statistics?.total_resources,
                description: "Available study materials",
                icon: BookOpen,
            },
            {
                title: "Total Downloads",
                value: statistics?.total_downloads,
                description: "Recorded resource downloads",
                icon: Download,
            },
            {
                title: "Departments",
                value: statistics?.total_departments,
                description: "Academic departments",
                icon: Building2,
            },
        ]
        : [
            {
                title: "Available Resources",
                value: statistics?.total_resources,
                description: "Study materials available to you",
                icon: BookOpen,
            },
            {
                title: "Subjects",
                value: statistics?.total_subjects,
                description: "Subjects in the academic portal",
                icon: GraduationCap,
            },
            {
                title: "Departments",
                value: statistics?.total_departments,
                description: "Academic departments",
                icon: Building2,
            },
        ];

    const sortedResources = [...recentResources].sort((a, b) => {
        return (
            new Date(b.created_at || 0).getTime() -
            new Date(a.created_at || 0).getTime()
        );
    });

    return (
        <MainLayout>
            <div className="page-heading">
                <div>
                    <h1>Overview<span>.</span></h1>
                    <p>
                        {isStaff
                            ? "Monitor academic information and learning activity."
                            : "Everything you need for a better learning experience."}
                    </p>
                </div>

                <div className="date-label">
                    {isAdmin
                        ? "Administrator Workspace"
                        : isTeacher
                            ? "Teacher Workspace"
                            : "Student Workspace"}
                </div>
            </div>

            <section className="welcome-banner">
                <div>
                    <p className="welcome-label">
                        {isStaff ? "YOUR WORKSPACE" : "YOUR LEARNING SPACE"}
                    </p>

                    <h2>
                        Welcome back{user?.username ? `, ${user.username}` : ""}!
                    </h2>

                    <p>
                        {isStaff
                            ? "Stay updated with academic information and student learning activity."
                            : "Stay focused, explore your resources and keep making progress."}
                    </p>
                </div>

                <div className="welcome-icon">
                    <GraduationCap size={48} />
                </div>
            </section>

            {loading ? (
                <p className="resource-message">
                    Loading dashboard statistics...
                </p>
            ) : error ? (
                <p className="resource-error">{error}</p>
            ) : (
                <section className="statistics-grid">
                    {cards.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div className="stat-card" key={item.title}>
                                <div className="stat-top">
                                    <span>{item.title}</span>
                                    <Icon size={21} />
                                </div>

                                <h2>{item.value ?? 0}</h2>
                                <p>{item.description}</p>
                            </div>
                        );
                    })}
                </section>
            )}

            <section className="dashboard-section">
                <div className="section-heading">
                    <div>
                        <h2>Recent learning resources</h2>
                        <p>
                            {isStaff
                                ? "Recently added study materials in your portal."
                                : "Explore the latest materials added for your studies."}
                        </p>
                    </div>

                    <Link to="/resources" className="text-link">
                        View all
                        <ArrowUpRight size={16} />
                    </Link>
                </div>

                {loading ? (
                    <p className="resource-message">
                        Loading learning resources...
                    </p>
                ) : recentResources.length === 0 ? (
                    <div className="empty-card">
                        <div className="empty-icon">
                            <BookOpen size={27} />
                        </div>

                        <h3>No learning resources yet</h3>

                        <p>
                            Study materials uploaded by your teachers
                            will appear here.
                        </p>

                        <Link to="/resources" className="text-link">
                            Explore resources
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>
                ) : (
                    <div className="resource-grid">
                        {sortedResources.slice(0, 4).map((resource) => (
                            <article className="resource-card" key={resource.id}>
                                <div className="resource-card-icon">
                                    <FileText size={25} />
                                </div>

                                <span className="resource-category">
                                    LEARNING MATERIAL
                                </span>

                                <h3>{resource.title}</h3>

                                <p className="resource-description">
                                    {resource.description ||
                                        "No description available."}
                                </p>

                                <div className="resource-card-footer">
                                    <span>Study resource</span>

                                    <button
                                        type="button"
                                        onClick={() => handleDownload(resource)}
                                    >
                                        <Download size={17} />
                                        Download
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </MainLayout>
    );
}

export default Dashboard;