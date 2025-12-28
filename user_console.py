import frappe

@frappe.whitelist()
def query_database(query):
    data = {'reply': 0}
    

    authorized_users = ["Administrator", "phusitb@itgreen.co.th", "jintawatp@itgreen.co.th", "spider@gmail.com" , "admerp99@gmail.com"]
    
    if frappe.session.user not in authorized_users:
        data['content'] = "Unauthorised User"
        return data
        
    try:
        content = frappe.db.sql(f"""{query}""", as_dict=True)
        if content:
            data['tablehead'] = list(content[0].keys())
        data['reply'] = 1
        data['content'] = content
    except Exception as e:
        data['reply'] = 2
        data['content'] = e

    return data