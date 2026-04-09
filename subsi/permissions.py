import frappe


def check_app_permission():
    """Called by hooks.py add_to_apps_screen has_permission."""
    if frappe.session.user == "Administrator":
        return True
    # Check if user has a role that grants access
    allowed_roles = {"System Manager", "Subsi User"}
    user_roles = set(frappe.get_roles(frappe.session.user))
    return bool(allowed_roles & user_roles)
