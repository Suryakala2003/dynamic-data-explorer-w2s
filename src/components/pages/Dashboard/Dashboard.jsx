import { useState, useMemo } from "react";
import CustomTabs from "../../common/Tabs/CustomTabs";
import DataTable from "../../common/DataTable/DataTable";
import Loader from "../../common/Loader/Loader";
import { useFetch } from "../../hooks/useFetch";
import "./Dashboard.css";

const CommonBtn = ({ onClick, children }) => (
    <button className="common-btn" onClick={onClick}>
        {children}
    </button>
);

const CommonCard = ({ iconPath, title, description }) => (
    <div className="common-card">
        <div className="card-icon">
            <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={iconPath} />
            </svg>
        </div>
        <div className="card-content">
            <h4>{title}</h4>
            <p>{description}</p>
        </div>
    </div>
);

const generateDynamicColumns = (dataArray, tableName) => {
    if (!dataArray || dataArray.length === 0) return { table_name: tableName, isAction: false, columns: [] };

    const firstItem = dataArray[0];
    const columns = Object.keys(firstItem).map(key => {
        const displayName = key
            .replace(/([A-Z])/g, ' $1')
            .replace(/_/g, ' ')
            .replace(/^./, str => str.toUpperCase())
            .trim();

        return {
            Field: key,
            DisplayName: displayName,
            FieldType: typeof firstItem[key]
        };
    });

    return {
        table_name: tableName,
        isAction: false,
        columns
    };
};

const Dashboard = () => {
    const [tab, setTab] = useState(0);

    const apiList = [
        "", // Dashboard (no API)
        "/users?limit=100&select=id,firstName,lastName,email,phone,age,gender,address",
        "/products?limit=100&select=id,title,description,category,price,brand,sku,warrantyInformation,availabilityStatus,images",
    ];

    const {
        data,
        loading,
        error,
        retry
    } = useFetch(apiList[tab]);

    const currentConfig = useMemo(() => {
        if (tab === 0) return { columns: [] };
        const tableName = tab === 1 ? "Users" : "Products";
        return generateDynamicColumns(data, tableName);
    }, [data, tab]);

    const currentColumns = currentConfig.columns;

    return (
        <div className="container mt-4">
            <CustomTabs
                tabs={[
                    { label: "Dashboard", icon: "📊" },
                    { label: "Users", icon: "👥" },
                    { label: "Products", icon: "📦" }
                ]}
                activeTab={tab}
                onChange={setTab}
            />

            {tab === 0 ? (
                <div className="landing-page mt-4">
                    <div className="landing-background">
                        <div className="circle-1"></div>
                        <div className="circle-2"></div>
                        <div className="dots-pattern left"></div>
                        <div className="dots-pattern right"></div>
                    </div>

                    <div className="landing-content">
                        <div className="assessment-badge">
                            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
                            Frontend Developer Assessment
                        </div>

                        <h1 className="main-title">Way2Smile Solutions</h1>

                        <div className="divider">
                            <span className="dot"></span>
                        </div>

                        <h2 className="sub-title">Dynamic Data Explorer</h2>
                        <p className="task-text">Machine Task</p>

                        <p className="description-text">
                            This application demonstrates a reusable table component that fetches<br />
                            and displays data from multiple APIs with dynamic columns.
                        </p>

                        <div className="developer-section">
                            <p className="dev-label">Developed By</p>
                            <div className="dev-name-container">
                                <div className="avatar-circle">
                                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                                </div>
                                <span className="dev-name">Suryakala S</span>
                            </div>
                        </div>

                        <CommonBtn onClick={() => setTab(1)}>
                            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg>
                            Start Exploring Data &rarr;
                        </CommonBtn>

                        <div className="cards-container">
                            <CommonCard
                                iconPath="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75"
                                title="Users Data"
                                description="Explore user information from the users API"
                            />
                            <CommonCard
                                iconPath="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.27 6.96L12 12.01l8.73-5.05 M12 22.08V12"
                                title="Products Data"
                                description="Browse product details from the products API"
                            />
                            <CommonCard
                                iconPath="M3 3v18h18 M18 9l-5 5-4-4-5 5"
                                title="Dynamic Table"
                                description="Reusable table with dynamic columns"
                            />
                        </div>
                    </div>
                </div>
            ) : (
                <>
                    <div className="section-header">
                        <h2 className="section-title">
                            {tab === 1 ? "👥 Users Data" : "📦 Products Data"}
                        </h2>
                        <p className="section-subtitle">
                            {tab === 1
                                ? "Manage and explore all user records fetched from the API."
                                : "Browse and filter all product records fetched from the API."}
                        </p>
                    </div>
                    {loading && <Loader />}
                    {error && (
                        <div className="error-state">
                            <svg viewBox="0 0 24 24" width="48" height="48" stroke="#ef4444" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="error-icon">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="12" y1="8" x2="12" y2="12"></line>
                                <line x1="12" y1="16" x2="12.01" y2="16"></line>
                            </svg>
                            <h5 className="error-title">Something went wrong</h5>
                            <p className="error-msg">We couldn&apos;t load the data. Please check your connection and try again.</p>
                            <button className="retry-btn" onClick={retry}>
                                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="1 4 1 10 7 10"></polyline>
                                    <path d="M3.51 15a9 9 0 1 0 .49-3.51"></path>
                                </svg>
                                Retry
                            </button>
                        </div>
                    )}
                    {!loading && !error && data && data.length > 0 && (
                        <DataTable columns={currentColumns} data={data} rowsPerPage={10} tableName={currentConfig.table_name} />
                    )}
                </>
            )}
        </div>
    );
};

export default Dashboard;