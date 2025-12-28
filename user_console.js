frappe.pages['user-console'].on_page_load = function(wrapper) {
    new MyPage(wrapper);
}

// PAGE CONTENT
MyPage = Class.extend({
    init: function(wrapper){
        this.page = frappe.ui.make_app_page({
            parent: wrapper,
            title: 'Users Latest Activity',
            single_column: true
        });
        this.autoRefreshInterval = null;
        this.make();
    },

    make: function(){
        $(this.page.main).html(frappe.estate_app_page.body);
        const today = new Date();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(today.getDate() - 0);
        $("#startDate").val(sevenDaysAgo.toISOString().slice(0, 10));
        $("#endDate").val(today.toISOString().slice(0, 10));

        let scrtag = document.createElement('script');
        scrtag.src = "https://unpkg.com/frappe-datatable@latest";
        scrtag.type = "text/javascript";
        document.head.appendChild(scrtag);

        $("#queryForm").submit(e => {
            e.preventDefault();
            this.runQuery();
        });

        $("#autoRefreshCheck").change(e => {
            this.toggleAutoRefresh(e.target.checked);
        });
    },

    toggleAutoRefresh: function(isChecked) {
        if (isChecked) {
            frappe.show_alert({ message: 'Auto-Refresh Enabled (30s)', indicator: 'green' }, 5);
            this.runQuery();
            this.autoRefreshInterval = setInterval(() => {
                this.runQuery();
            }, 30000);
        } else {
            frappe.show_alert('Auto-Refresh Disabled', 5);
            clearInterval(this.autoRefreshInterval);
            this.autoRefreshInterval = null;
        }
    },

    runQuery: function() {
        const startDate = $("#startDate").val();
        const endDate = $("#endDate").val();

        if (!startDate || !endDate) {
            frappe.msgprint("Please select both Start Date and End Date.");
            return;
        }
        if (startDate > endDate) {
            frappe.msgprint("Start Date cannot be after End Date.");
            return;
        }

        // --- แก้ไข Query ตรงนี้ ---
        const formquery = `
            SELECT
                u.name AS user_name, u.email, u.last_login,
                u.last_active, a.operation, a.subject,
                a.status, a.creation AS log_time
            FROM \`tabActivity Log\` AS a
            JOIN \`tabUser\` AS u ON a.user = u.name
            -- หาเวลาล่าสุดของแต่ละ User โดยไม่สนใจวันที่
            JOIN (
                SELECT user, MAX(creation) AS max_creation
                FROM \`tabActivity Log\`
                WHERE operation IN ('Login', 'Logout')
                GROUP BY user
            ) AS latest
            ON a.user = latest.user AND a.creation = latest.max_creation
            -- *** ย้ายเงื่อนไขวันที่มาไว้ข้างนอกสุด ***
            WHERE
                DATE(a.creation) BETWEEN '${startDate}' AND '${endDate}'
            ORDER BY
                a.creation DESC;
        `;
        // ------------------------
        this.makeQuery(formquery);
    },

    makeQuery: function(formQuery){
        frappe.call({
            method: "erpnext.accounts.page.user_console.user_console.query_database",
            args: {query:formQuery},
            callback: (r) => {
                let result = r.message;
                if (result.reply === 0) {
                    frappe.throw(result.content);
                } else if (result.reply === 2) {
                    $("#queryResult").html(`<div class="text-danger">${result.content}</div>`);
                } else {
                    if (result.content && result.content.length > 0) {
                        this.makeTable(result);
                    } else {
                        frappe.msgprint("No latest activity found for any user in the selected date range.");
                        $("#queryResult").html("");
                    }
                }
            }
        });
    },

    makeTable: function(data){
        document.querySelector("#queryResult").innerHTML = "";
        const formattedColumns = data.tablehead.map(col => {
            let columnOptions = {
                id: col,
                name: col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                editable: false,
                width: col === 'email' ? 250 : (col === 'log_time' ? 180 : 120)
            };
            if (col === 'operation') {
                columnOptions.format = (value) => value === 'Login' ? `<span style="color: #28a745; font-weight: bold;">${value}</span>` : `<span style="color: #ff9800;">${value}</span>`;
            }
            if (col === 'status') {
                columnOptions.format = (value) => {
                    if (value === 'Success') return `<span style="color: #28a745;">${value}</span>`;
                    if (value === 'Failed') return `<span style="color: #dc3545; font-weight: bold;">${value}</span>`;
                    return value;
                };
            }
            return columnOptions;
        });

        let datatable = new DataTable("#queryResult", {
            columns: formattedColumns,
            data: data.content,
            inlineFilters: true,
            dropdownButton: '▼'
        });
    }
});

let body = `
    <div>
        <form id="queryForm">
            <div class="row">
                <div class="form-group col-md-5">
                    <label for="startDate">Start Date</label>
                    <input type="date" id="startDate" class="form-control">
                </div>
                <div class="form-group col-md-5">
                    <label for="endDate">End Date</label>
                    <input type="date" id="endDate" class="form-control">
                </div>
                <div class="form-group col-md-2" style="margin-top: 32px;">
                     <button type="submit" class="btn btn-primary w-100">Get Latest Activity</button>
                </div>
            </div>
        </form>
        <div class="form-check mt-2">
            <input class="form-check-input" type="checkbox" id="autoRefreshCheck">
            <label class="form-check-label" for="autoRefreshCheck">
                Auto-Refresh every 30 seconds 🔄
            </label>
        </div>
        <hr>
    </div>
    <div id="queryResult">
        <p class="text-muted">Select a date range to see the latest activity for each user.</p>
    </div>
`;

frappe.estate_app_page = {
    body: body
};