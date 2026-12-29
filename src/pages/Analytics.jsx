import { useEffect, useState } from "react";
import {
    Users,
    BookOpen,
    Download,
    GraduationCap,
    Activity,
} from "lucide-react";

import MainLayout from "../layouts/MainLayout";
import api from "../services/api";
import "../styles/analytics.css";

function Analytics() {
    const [academic, setAcademic] = useState(null);
    const [resources, setResources] = useState(null);
    const [activity, setActivity] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const [academicResponse, resourceResponse, activityResponse] =
                    await Promise.all([
                        api.get("/analytics/academic-overview/"),
                        api.get("/analytics/resource-statistics/"),
                        api.get("/analytics/student-activity/"),
                    ]);

                setAcademic(academicResponse.data);
                setResources(resourceResponse.data);
                setActivity(activityResponse.data);
            } catch (err) {
                setError(
                    "Unable to load analytics. Please check your permissions."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    const statistics = [
        {
            title: "Total Students",
            value: academic?.total_students ?? 0,
            icon: Users,
        },
        {
            title: "Departments",
            value: academic?.total_departments ?? 0,
            icon: GraduationCap,
        },
        {
            title: "Learning Resources",
            value: resources?.total_resources ?? 0,
            icon: BookOpen,
        },
        {
            title: "Total Downloads",
            value: activity?.total_downloads ?? 0,
            icon: Download,
        },
    ];

    return (
        <MainLayout>
            <div className="page-heading">
                <div>
                    <h1>Analytics<span>.</span></h1>
                    <p>Monitor academic information and learning activity.</p>
                </div>
                <div className="date-label">Analytics Overview</div>
            </div>

            {loading ? (
                <p>Loading analytics...</p>
            ) : error ? (
                <p className="error-message">{error}</p>
            ) : (
                <>
                    <section className="statistics-grid">
                        {statistics.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div className="stat-card" key={item.title}>
                                    <div className="stat-card-top">
                                        <span>{item.title}</span>
                                        <Icon size={21} />
                                    </div>

                                    <h2>{item.value}</h2>
                                </div>
                            );
                        })}
                    </section>

                    <section className="analytics-grid">
                        <div className="analytics-panel">
                            <h3>
                                <Activity size={19} />
                                Recent Student Activity
                            </h3>

                            {activity?.recent_activity?.length ? (
                                <div className="analytics-table-wrapper">
                                    <table className="analytics-table">
                                        <thead>
                                            <tr>
                                                <th>Student</th>
                                                <th>Resource</th>
                                                <th>Activity</th>
                                                <th>Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {activity.recent_activity.map(
                                                (item, index) => (
                                                    <tr key={index}>
                                                        <td>{item.student}</td>
                                                        <td>{item.resource}</td>
                                                        <td>{item.activity_type}</td>
                                                        <td>
                                                            {new Date(
                                                                item.accessed_at
                                                            ).toLocaleDateString()}
                                                        </td>
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="analytics-empty">
                                    No student activity recorded yet.
                                </p>
                            )}
                        </div>

                        <div className="analytics-panel">
                            <h3>
                                <BookOpen size={19} />
                                Popular Resources
                            </h3>

                            {activity?.popular_resources?.length ? (
                                <div className="popular-resource-list">
                                    {activity.popular_resources.map(
                                        (item) => (
                                            <div
                                                className="popular-resource-item"
                                                key={item.resource__id}
                                            >
                                                <div>
                                                    <strong>
                                                        {item.resource__title}
                                                    </strong>
                                                    <p>Resource downloads</p>
                                                </div>

                                                <span>
                                                    {item.download_count}
                                                </span>
                                            </div>
                                        )
                                    )}
                                </div>
                            ) : (
                                <p className="analytics-empty">
                                    No resource downloads recorded yet.
                                </p>
                            )}
                        </div>
                    </section>
                </>
            )}
        </MainLayout>
    );
}

export default Analytics;