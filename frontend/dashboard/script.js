

// ==========================================
// NEIGHBOURHOOD COMMUNITY DASHBOARD
// ==========================================


// 1. DISPLAY THE CURRENT DATE

const topbar = document.querySelector(".topbar");

const dateDisplay = document.createElement("div");
dateDisplay.className = "date-display";

dateDisplay.innerHTML = `
    <i class="fas fa-calendar-alt"></i>
    <span>${new Date().toLocaleDateString("en-GB", {
        weekday: "short",
        day: "numeric",
        month: "long",
        year: "numeric"
    })}</span>
`;

topbar.appendChild(dateDisplay);


// 2. HANDLE SIDEBAR NAVIGATION HIGHLIGHTING

const navigationLinks = document.querySelectorAll(".sidebar nav a");

navigationLinks.forEach(link => {
    link.addEventListener("click", function () {
        navigationLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});


// 3. DISPLAY A WELCOME MESSAGE

console.log("Neighbourhood Community Dashboard loaded successfully.");


// 4. DISPLAY SAMPLE COMMUNITY STATISTICS

// Real counts from the modules (browser storage); sample value if empty.
function countFromModule(key, sample) {
    try {
        const list = JSON.parse(localStorage.getItem(key));
        return Array.isArray(list) ? list.length : sample;
    } catch {
        return sample;
    }
}

const statistics = {
    residents: 120,
    announcements: countFromModule("nc_announcements", 15),
    events: countFromModule("nc_events", 8),
    complaints: 6
};


// UPDATE DASHBOARD STATISTICS

document.getElementById("residentsCount").textContent = statistics.residents;
document.getElementById("announcementsCount").textContent = statistics.announcements;
document.getElementById("eventsCount").textContent = statistics.events;
document.getElementById("complaintsCount").textContent = statistics.complaints;


// 5. DISPLAY RECENT COMMUNITY ACTIVITIES

const activities = [
    {
        activity: "Community clean-up announced",
        type: "Announcement",
        date: "03 Dec 2026"
    },
    {
        activity: "Residents meeting scheduled",
        type: "Event",
        date: "02 Dec 2026"
    },
    {
        activity: "Street lighting issue reported",
        type: "Complaint",
        date: "01 Dec 2026"
    },
    {
        activity: "Water supply update published",
        type: "Announcement",
        date: "30 Nov 2026"
    }
];

const activityTable = document.getElementById("activityTable");

activityTable.innerHTML = "";

activities.forEach(item => {
    const row = document.createElement("tr");

    row.innerHTML = `
        <td>${item.activity}</td>
        <td>${item.type}</td>
        <td>${item.date}</td>
    `;

    activityTable.appendChild(row);
});

console.log("Dashboard statistics and activities loaded.");


// 6. EXPORT DASHBOARD REPORT AS A BRANDED PDF

const exportButton = document.getElementById("exportReportBtn");

exportButton.addEventListener("click", function () {

    // Check if the PDF library is available

    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert("PDF generator is not available. Please check your internet connection and refresh the page.");
        return;
    }

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF("portrait", "mm", "a4");

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;

    const reportDate = new Date().toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });


    // BRANDED GREEN HEADER

    doc.setFillColor(23, 107, 69);
    doc.rect(0, 0, pageWidth, 43, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);

    doc.text("NEIGHBOURHOOD COMMUNITY", margin, 17);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text("COMMUNITY MANAGEMENT SYSTEM", margin, 25);

    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.5);

    doc.line(margin, 30, pageWidth - margin, 30);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);

    doc.text("COMMUNITY OVERVIEW REPORT", margin, 38);


    // REPORT GENERATION DATE

    doc.setTextColor(90, 90, 90);
    doc.setFontSize(10);

    doc.text(`Generated on: ${reportDate}`, margin, 53);


    // COMMUNITY STATISTICS SECTION

    doc.setTextColor(23, 107, 69);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);

    doc.text("Community Statistics", margin, 66);

    const statItems = [
        { label: "Total Residents", value: statistics.residents },
        { label: "Announcements", value: statistics.announcements },
        { label: "Community Events", value: statistics.events },
        { label: "Complaints", value: statistics.complaints }
    ];

    const gap = 4;

    const cardWidth = (
        pageWidth - (margin * 2) - (gap * 3)
    ) / 4;

    const cardY = 72;
    const cardHeight = 25;

    statItems.forEach((item, index) => {

        const x = margin + index * (cardWidth + gap);

        doc.setFillColor(242, 248, 244);
        doc.setDrawColor(190, 220, 201);

        doc.roundedRect(
            x,
            cardY,
            cardWidth,
            cardHeight,
            2,
            2,
            "FD"
        );

        doc.setTextColor(23, 107, 69);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);

        doc.text(
            String(item.value),
            x + cardWidth / 2,
            cardY + 11,
            { align: "center" }
        );

        doc.setTextColor(80, 80, 80);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);

        doc.text(
            item.label,
            x + cardWidth / 2,
            cardY + 19,
            { align: "center" }
        );

    });


    // RECENT COMMUNITY ACTIVITIES SECTION

    doc.setTextColor(23, 107, 69);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);

    doc.text("Recent Community Activities", margin, 111);

    const activityRows = activities.length > 0
        ? activities.map(item => [
            item.activity,
            item.type,
            item.date
        ])
        : [["No activities available", "-", "-"]];


    // CREATE FORMATTED ACTIVITIES TABLE

    doc.autoTable({

        startY: 117,

        head: [
            ["Activity", "Type", "Date"]
        ],

        body: activityRows,

        theme: "grid",

        margin: {
            left: margin,
            right: margin,
            bottom: 20
        },

        styles: {
            font: "helvetica",
            fontSize: 9,
            cellPadding: 5,
            textColor: [55, 55, 55],
            lineColor: [220, 230, 223],
            lineWidth: 0.2
        },

        headStyles: {
            fillColor: [23, 107, 69],
            textColor: [255, 255, 255],
            fontStyle: "bold"
        },

        alternateRowStyles: {
            fillColor: [244, 248, 245]
        },

        columnStyles: {
            0: { cellWidth: 95 },
            1: { cellWidth: 35 },
            2: { cellWidth: 50 }
        },

        // ADD FOOTER TO EVERY PDF PAGE

        didDrawPage: function () {

            doc.setDrawColor(190, 220, 201);

            doc.line(
                margin,
                pageHeight - 17,
                pageWidth - margin,
                pageHeight - 17
            );

            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);
            doc.setTextColor(100, 100, 100);

            doc.text(
                "Neighbourhood Community | Community Management System",
                margin,
                pageHeight - 10
            );

            doc.text(
                `Page ${doc.internal.getNumberOfPages()}`,
                pageWidth - margin,
                pageHeight - 10,
                { align: "right" }
            );

        }

    });


    // DOWNLOAD THE PDF REPORT

    const fileDate = new Date().toISOString().slice(0, 10);

    doc.save(`Neighbourhood-Community-Report-${fileDate}.pdf`);

});
