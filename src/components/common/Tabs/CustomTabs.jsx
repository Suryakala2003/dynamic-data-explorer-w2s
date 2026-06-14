import "./CustomTabs.css";


const CustomTabs = ({
    tabs,
    activeTab,
    onChange
}) => {


    return (

        <div className="custom-tabs">

            {
                tabs.map((tab, index) => (

                    <button
                        key={index}
                        className={
                            activeTab === index
                                ? "active-tab"
                                : ""
                        }

                        onClick={() => onChange(index)}

                    >

                        {tab.icon && <span>{tab.icon}</span>}
                        <span>{tab.label}</span>

                    </button>

                ))
            }

        </div>

    )

}


export default CustomTabs;