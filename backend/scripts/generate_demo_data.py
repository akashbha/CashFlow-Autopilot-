"""
CashFlow Autopilot - Synthetic SME Dataset Generator
Generates realistic financial data for Indian SMEs (Manufacturing sector)
"""

import json
import random
import datetime

def generate_dataset():
    random.seed(42)
    base_date = datetime.date(2026, 8, 25)

    company = {
        "id": "comp_shreetech_01",
        "name": "ShreeTech Components Pvt. Ltd.",
        "industry": "Precision Auto & Electrical Manufacturing SME",
        "currency": "INR (₹)",
        "city": "Pune",
        "state": "Maharashtra",
        "gstin": "27AABCS1429B1Z8",
        "available_cash": 482000,
        "monthly_revenue": 2540000,
        "min_safe_cash_threshold": 100000
    }

    # 1. 50 Customers
    customers = []
    reliability_tiers = ["reliable", "moderate", "frequently_late"]
    for i in range(1, 51):
        rel = reliability_tiers[i % 3] if i > 4 else ("moderate" if i == 1 else "frequently_late" if i == 2 else "reliable")
        avg_delay = random.randint(1, 4) if rel == "reliable" else random.randint(7, 14) if rel == "moderate" else random.randint(16, 28)
        customers.append({
            "id": f"cust_{i}",
            "name": f"Precision Client #{i} Pvt Ltd" if i > 4 else ["ABC Traders & Auto Spares", "Delta Precision Engg", "Mahindra Die-Cast Ltd", "Tata AutoComp Vendor Unit"][i - 1],
            "segment": "Automotive OEM Tier-2" if i % 2 == 0 else "Industrial Equipment",
            "reliability": rel,
            "avg_payment_delay_days": avg_delay,
            "credit_limit": 500000,
            "total_invoiced": 300000 + i * 20000,
            "outstanding_balance": 48500 if i == 1 else 80000 if i == 2 else 65000 if i == 3 else 90500 if i == 4 else (25000 if i % 4 == 0 else 0)
        })

    # 2. 200 Invoices
    invoices = []
    for i in range(1, 201):
        c = customers[(i - 1) % len(customers)]
        amt = round((20000 + (i * 3500) % 90000) / 500) * 500
        is_hist = i > 15
        is_overdue = not is_hist and i <= 3 and c["reliability"] != "reliable"
        status = "paid" if is_hist else ("overdue" if is_overdue else "pending")
        invoices.append({
            "id": f"inv_{1000 + i}",
            "invoice_number": f"INV-{1000 + i}",
            "customer_id": c["id"],
            "customer_name": c["name"],
            "amount": 48500 if i == 1 else 80000 if i == 2 else 65000 if i == 3 else 90500 if i == 4 else amt,
            "issue_date": (base_date - datetime.timedelta(days=30)).isoformat() if not is_hist else (base_date - datetime.timedelta(days=90)).isoformat(),
            "due_date": (base_date - datetime.timedelta(days=8 if i == 1 else 11 if i == 2 else -10)).isoformat() if not is_hist else (base_date - datetime.timedelta(days=60)).isoformat(),
            "status": status,
            "days_overdue": 8 if i == 1 else 11 if i == 2 else (random.randint(3, 14) if is_overdue else 0),
            "payment_probability": 0.82 if i == 1 else 0.65 if i == 2 else 0.95 if i == 3 else 0.91 if i == 4 else (0.92 if c["reliability"] == "reliable" else 0.74 if c["reliability"] == "moderate" else 0.52)
        })

    # 3. 30 Suppliers
    suppliers = []
    for i in range(1, 31):
        suppliers.append({
            "id": f"supp_{i}",
            "name": f"Apex Metal Alloys & Sheets Ltd" if i == 1 else f"MSEDCL Electricity Power" if i == 2 else f"Supplier Vendor #{i} Pune",
            "category": "Raw Materials" if i % 3 == 0 else "Tooling & Consumables" if i % 3 == 1 else "Utilities & Facilities",
            "flexibility_days": 7 if i == 1 else 0 if i == 2 else random.randint(3, 15),
            "payment_terms": "Net 30 Days"
        })

    # 4. 200 Supplier Obligations
    obligations = []
    for i in range(1, 201):
        s = suppliers[(i - 1) % len(suppliers)]
        obligations.append({
            "id": f"ob_{i}",
            "supplier_id": s["id"],
            "supplier_name": s["name"],
            "amount": 60000 if i == 1 else 55000 if i == 2 else 75000 if i == 3 else round((15000 + (i * 4123) % 75000) / 1000) * 1000,
            "due_date": (base_date + datetime.timedelta(days=6 if i == 1 else 8 if i == 2 else 11 if i == 3 else i % 30)).isoformat(),
            "status": "pending" if i <= 30 else "paid",
            "is_critical": s["category"].startswith("Utilities")
        })

    # 5. 2000 Transactions
    transactions = []
    categories = ["Customer Payment", "Raw Materials", "Payroll & Salaries", "Electricity & Power", "Rent & Facilities", "Logistics & Transport", "GST & Taxes"]
    for i in range(1, 2001):
        cat = "Customer Payment" if i % 3 == 0 else categories[i % len(categories)]
        t_type = "INFLOW" if cat == "Customer Payment" else "OUTFLOW"
        days_ago = int((i / 2000) * 180)
        t_date = (base_date - datetime.timedelta(days=days_ago)).isoformat()
        amt = round((10000 + (i * 2741) % 120000) / 500) * 500
        transactions.append({
            "id": f"tx_{i}",
            "date": t_date,
            "amount": amt,
            "type": t_type,
            "category": cat,
            "reference": f"HDFC{t_date.replace('-', '')}{1000 + i}",
            "payment_mode": ["NEFT", "RTGS", "UPI", "IMPS"][i % 4]
        })

    dataset = {
        "company": company,
        "customer_count": len(customers),
        "invoice_count": len(invoices),
        "supplier_count": len(suppliers),
        "obligation_count": len(obligations),
        "transaction_count": len(transactions),
        "customers": customers,
        "invoices": invoices,
        "suppliers": suppliers,
        "obligations": obligations,
        "transactions": transactions
    }

    with open("backend/scripts/demo_dataset.json", "w") as f:
        json.dump(dataset, f, indent=2)

    print(f"Generated synthetic SME dataset successfully with {len(customers)} customers, {len(invoices)} invoices, {len(suppliers)} suppliers, {len(obligations)} obligations, {len(transactions)} transactions.")

if __name__ == "__main__":
    generate_dataset()
