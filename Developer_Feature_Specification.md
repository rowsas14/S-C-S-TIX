Merchandise POS System
Developer Feature Specification
Phase 1 — What to build, how it works, which tables to use


Document Type	Developer Feature Spec — Internal
Project	Standalone Merchandise POS System
Phase	Phase 1
Audience	Backend & Frontend Developers, Tech Lead
Version	1.0
 
How to Read This Document
This is a straight-talking feature breakdown for developers. For each feature you will find:
•	What the feature is and why it exists
•	Exactly what needs to be built
•	Which database tables are involved
•	The API endpoints you need to expose
•	Business rules the code must enforce
•	Edge cases to watch out for

Priority labels — Must Have: build in Phase 1. Nice to Have: include if time allows. Phase 2: do not build now.
 
Feature 1 — Authentication & Role-Based Access
What is this?
Every user logs in with email and password. Based on their role they can only access what they are allowed to. There are 4 roles: Super Admin, Supervisor, Cashier, Inventory Manager.

What to build
•	Login endpoint — takes email + password, returns a JWT token
•	Logout endpoint — invalidates the token
•	Middleware that checks the JWT on every protected route
•	Role guard — each endpoint checks if the caller has the right role
•	Passwords hashed with bcrypt — never store plain text
•	Lock account after 5 wrong password attempts for 15 minutes

Features and tables
Feature	What it does	Priority	DB Tables
Login / Auth	Email + password login, returns JWT	Must Have	users, roles
Role Guard	Check role on every API call	Must Have	users, roles, role_permissions
Token Refresh	Keep user logged in without re-login	Nice to Have	users

API Endpoints
Method	Endpoint	Who	What it does
POST	/api/auth/login	Anyone	Login with email + password. Returns JWT.
POST	/api/auth/logout	Logged-in user	Invalidate current token.
GET	/api/auth/me	Logged-in user	Return current user profile and role.
POST	/api/auth/refresh	Logged-in user	Refresh JWT token.

Business Rules
•	JWT must include user id, role, and outlet id(s) they are assigned to
•	A deactivated user cannot log in — return 403
•	Wrong password 5 times in a row — lock account for 15 minutes

Edge Cases
•	User assigned to multiple outlets — JWT should include all their outlet ids
•	Role changes take effect on next login or token refresh — not immediately
 
Feature 2 — User Management
What is this?
Super Admin creates all users and assigns them a role. Supervisors can assign existing users to their own outlet only — they cannot create new users or change roles.

What to build
•	Create user — Super Admin only
•	List all users with filters: role, outlet, status
•	Get a single user profile
•	Edit user details — name, email
•	Deactivate user — soft delete, never hard delete
•	Assign a user to an outlet
•	Remove a user from an outlet

Features and tables
Feature	What it does	Priority	DB Tables
Create User	Super Admin creates a new staff account	Must Have	users, roles
Assign to Outlet	Link a user to one or more outlets	Must Have	user_outlets
Deactivate User	Block login without deleting data	Must Have	users

API Endpoints
Method	Endpoint	Who	What it does
POST	/api/users	Super Admin	Create a new user
GET	/api/users	Super Admin, Supervisor	List users. Supervisor sees own outlet only.
GET	/api/users/:id	Super Admin, Supervisor	Get user details
PUT	/api/users/:id	Super Admin	Edit user
PATCH	/api/users/:id/deactivate	Super Admin	Deactivate a user
POST	/api/users/:id/outlets	Super Admin, Supervisor	Assign user to outlet
DELETE	/api/users/:id/outlets/:outletId	Super Admin, Supervisor	Remove user from outlet

Business Rules
•	Supervisor can only assign users to their own outlet — not any other outlet
•	Supervisor cannot create new users or change a user role
•	A user can be assigned to multiple outlets
•	Deactivated users stay in the database — do not delete them
•	Email must be unique across all users

Edge Cases
•	Deactivating a user who has an open till session — close the session first, then deactivate
•	Supervisor tries to assign a user to a different outlet — return 403
 
Feature 3 — Venue & Outlet Management
What is this?
A Venue is a physical location like a stadium or arena. Inside each venue there are Outlets — the shops, kiosks, or counters where sales happen. Each outlet can have multiple POS tills. Super Admin creates and manages all of these.

What to build
•	Create, edit, and deactivate venues
•	Create, edit, and deactivate outlets linked to a venue
•	Create tills under an outlet
•	List venues and outlets with status filters

Features and tables
Feature	What it does	Priority	DB Tables
Venues	Top-level physical location (e.g. stadium)	Must Have	venues
Outlets	Retail point inside a venue	Must Have	outlets
Tills	POS terminal inside an outlet	Must Have	tills

API Endpoints
Method	Endpoint	Who	What it does
POST	/api/venues	Super Admin	Create a venue
GET	/api/venues	All roles	List all venues
PUT	/api/venues/:id	Super Admin	Edit venue
PATCH	/api/venues/:id/deactivate	Super Admin	Deactivate venue
POST	/api/outlets	Super Admin	Create an outlet
GET	/api/outlets	All roles	List outlets. Filter by venue_id.
PUT	/api/outlets/:id	Super Admin	Edit outlet
PATCH	/api/outlets/:id/deactivate	Super Admin	Deactivate outlet
POST	/api/outlets/:id/tills	Super Admin	Create a till inside an outlet
GET	/api/outlets/:id/tills	All roles	List tills for an outlet

Business Rules
•	Cannot deactivate a venue that has active outlets — deactivate outlets first
•	Cannot deactivate an outlet that has an open till session
•	Outlet type must be one of: shop, counter, kiosk, back_office
•	Till names must be unique within the same outlet

Edge Cases
•	Deactivating an outlet with active stock — stock data stays in the database, just no new sales allowed
•	Stock is shared across all tills in an outlet — it is not split per till
 
Feature 4 — Product Catalogue
What is this?
Super Admin manages all products. A product can have variants like size or colour. Each product or variant has a barcode. The POS uses barcode scanning to instantly find and add products to the basket.

What to build
•	Create, edit, and deactivate products
•	Manage product variants — size, colour, style
•	Assign one or more barcodes per product or per variant
•	Manage categories and subcategories
•	Search products by name, SKU, or barcode
•	Look up a product instantly by barcode scan

Features and tables
Feature	What it does	Priority	DB Tables
Products	Core product master data	Must Have	products, categories
Variants	Size / colour / style options	Must Have	product_variants
Barcodes	One or more barcodes per item	Must Have	product_barcodes
Images	Product photos	Nice to Have	product_images
Outlet Pricing	Different price per outlet	Nice to Have	outlet_pricing

API Endpoints
Method	Endpoint	Who	What it does
POST	/api/products	Super Admin	Create a product
GET	/api/products	All roles	List products. Filter by category, status, search term.
GET	/api/products/:id	All roles	Get product with variants and barcodes
PUT	/api/products/:id	Super Admin	Edit product
PATCH	/api/products/:id/deactivate	Super Admin	Deactivate product
POST	/api/products/:id/variants	Super Admin	Add a variant
PUT	/api/products/:id/variants/:variantId	Super Admin	Edit a variant
POST	/api/products/:id/barcodes	Super Admin	Add barcode to product or variant
GET	/api/products/barcode/:barcode	All roles	Look up product by barcode — used by POS scanner
POST	/api/categories	Super Admin	Create a category
GET	/api/categories	All roles	List all categories

Business Rules
•	SKU must be unique across all products
•	Barcode must be unique across all products and variants
•	If a variant has no price set, fall back to the parent product price
•	Deactivated products cannot be added to a new sale
•	A product with existing stock or sales history cannot be hard deleted — only deactivated

Edge Cases
•	Barcode scan finds no product — POS shows "Product not found" and allows manual search
•	Same barcode added twice — reject with 409 Conflict
 
Feature 5 — Inventory Management
What is this?
Stock is tracked per product (or variant) per outlet. Every time stock moves — sale, return, transfer, receipt — we write a stock_movement record. This gives a full audit trail and the current stock level at any time.

What to build
•	View current stock levels by outlet
•	Receive new stock into an outlet
•	Transfer stock between outlets
•	Manual stock adjustment with a reason
•	Record damaged or lost stock
•	Stocktake — count physical stock, record variance, apply correction
•	Low stock alerts when qty falls below the reorder level
•	Full stock movement history

Features and tables
Feature	What it does	Priority	DB Tables
Inventory	Current stock per product per outlet	Must Have	inventory
Stock Movements	Every stock in/out event logged	Must Have	stock_movements
Transfers	Move stock from one outlet to another	Must Have	stock_transfers
Stocktake	Physical count vs system count	Must Have	stocktakes, stocktake_lines

API Endpoints
Method	Endpoint	Who	What it does
GET	/api/inventory	All except Cashier	View stock levels. Filter by outlet, product.
GET	/api/inventory/low-stock	Inv Mgr, Supervisor, Admin	Products below reorder level
POST	/api/inventory/receive	Inventory Manager	Receive stock into outlet
POST	/api/inventory/adjust	Inv Mgr, Supervisor	Manual stock adjustment with reason
POST	/api/inventory/damaged	Inventory Manager	Record damaged or lost stock
POST	/api/stock-transfers	Inv Mgr, Supervisor	Create a stock transfer between outlets
PATCH	/api/stock-transfers/:id/complete	Inventory Manager	Confirm transfer received at destination
POST	/api/stocktakes	Inv Mgr, Supervisor	Start a stocktake for an outlet
POST	/api/stocktakes/:id/lines	Inventory Manager	Submit counted qty for a product
POST	/api/stocktakes/:id/complete	Supervisor	Complete stocktake and apply corrections
GET	/api/stock-movements	All except Cashier	View movement history. Filter by date, outlet, product.

Business Rules
•	Stock cannot go below zero — check before writing, return 400 if insufficient
•	Every single stock change must write a record to stock_movements — no exceptions
•	For a transfer: deduct from source immediately, add to destination only when confirmed
•	qty_available = qty_on_hand minus qty_reserved — this is what can be sold
•	Two stocktakes cannot be open at the same time for the same outlet

Edge Cases
•	Stock transfer in transit — if source outlet tries to sell the in-transit stock, qty_available already accounts for it
•	Stocktake started while sales are still happening — movements during the count still go through, apply variance at end
 
Feature 6 — Till & Cash Management
What is this?
Before a cashier can make sales they open a till session with a starting cash float. During the shift a supervisor can do cash lifts (remove cash) or drops (add cash). At end of shift the till is closed and cash is counted. The system shows the variance.

What to build
•	Open a till session with an opening float amount
•	Record cash lifts and drops during the session
•	Close till with a closing cash count
•	Calculate expected cash and variance
•	Enforce one open session per till at a time
•	Enforce one open session per cashier at a time

Features and tables
Feature	What it does	Priority	DB Tables
Tills	Physical POS terminal record	Must Have	tills
Till Sessions	One working shift on a till	Must Have	till_sessions
Cash Movements	Lift, drop, and float records	Must Have	cash_movements

API Endpoints
Method	Endpoint	Who	What it does
POST	/api/till-sessions/open	Cashier, Supervisor	Open a till with a float amount
POST	/api/till-sessions/:id/close	Cashier, Supervisor	Close till — submit closing cash count
POST	/api/till-sessions/:id/lift	Supervisor	Remove cash from till
POST	/api/till-sessions/:id/drop	Supervisor	Add cash to till
GET	/api/till-sessions	Supervisor, Admin	List sessions. Filter by till, date, status.
GET	/api/till-sessions/:id	Supervisor, Admin	Get session detail with all cash movements
GET	/api/till-sessions/active	Cashier	Get own currently open session

Business Rules
•	Only one open session per till — reject open request if already open
•	A cashier can only have one open session at a time across all tills
•	Cash lift and drop must be done by a Supervisor
•	Expected cash = opening float + all cash sales - all lifts + all drops
•	A sale cannot be processed if the till has no open session — return 400

Edge Cases
•	Cashier logs out without closing their till — session stays open, Supervisor can close it
•	System crash during an open session — session stays open, needs manual close by Supervisor with a note
 
Feature 7 — POS Sales
What is this?
The main feature. A cashier scans products, builds a basket, takes payment, and completes the sale. Stock is reduced automatically. A receipt is issued.

What to build
•	Create a sale basket linked to an open till session
•	Add items by barcode scan or product search
•	Change quantity or void a basket line
•	Suspend a sale and resume it later
•	Apply promo codes or manual discounts (manual needs Supervisor approval)
•	Calculate tax per line and total
•	Process payment — cash, card, split, store credit
•	Complete sale — reduce stock, write records, issue receipt
•	Void a completed sale — Supervisor only, reverses all stock

Features and tables
Feature	What it does	Priority	DB Tables
Sales	Main sale header record	Must Have	sales
Sale Lines	Each product line in the sale	Must Have	sale_lines
Sale Payments	How the customer paid	Must Have	sale_payments
Sale Discounts	Discounts applied to the sale	Must Have	sale_discounts
Receipts	Receipt records for reprint	Must Have	receipts
Stock Update	Stock reduced when sale completes	Must Have	inventory, stock_movements

API Endpoints
Method	Endpoint	Who	What it does
POST	/api/sales	Cashier, Supervisor	Start a new sale (open basket)
POST	/api/sales/:id/items	Cashier, Supervisor	Add item to basket by product id or barcode
PATCH	/api/sales/:id/items/:lineId	Cashier, Supervisor	Change qty or void a basket line
POST	/api/sales/:id/discount	Supervisor	Apply manual discount — Supervisor only
POST	/api/sales/:id/promo	Cashier, Supervisor	Apply a promo code
POST	/api/sales/:id/suspend	Cashier, Supervisor	Suspend the sale
POST	/api/sales/:id/resume	Cashier, Supervisor	Resume a suspended sale
POST	/api/sales/:id/pay	Cashier, Supervisor	Submit payment and complete the sale
POST	/api/sales/:id/void	Supervisor	Void a completed sale and reverse stock
GET	/api/sales/:id/receipt	Cashier, Supervisor	Get receipt data for printing
POST	/api/sales/:id/receipt/reprint	Cashier, Supervisor	Reprint a receipt

Business Rules
•	A sale must be linked to an open till session — no open session means no sale
•	Check qty_available before adding item to basket — block if out of stock
•	Stock is only deducted when the sale is completed — not when added to basket
•	For split payments, total of all payments must equal the sale total exactly
•	Manual discount requires Supervisor — log the supervisor id who approved it
•	Voiding a sale must reverse all stock movements from that sale
•	Sale reference must be unique and readable — e.g. SAL-20240315-0042

Edge Cases
•	Stock drops between basket add and payment — block checkout, alert cashier to remove or reduce item
•	Card payment fails midway — keep basket open, allow retry or switch payment method
•	Suspended basket — only original cashier or Supervisor can resume it
•	Use an idempotency key on the pay endpoint to prevent duplicate charges if request is retried
 
Feature 8 — Returns & Refunds
What is this?
A customer returns an item. The cashier finds the original sale, selects what to return, captures a reason, processes the refund, and returns the item to stock.

What to build
•	Look up original sale by sale reference
•	Select full sale return or partial return of individual lines
•	Choose whether to restock returned items or write them off
•	Refund to original payment method or store credit
•	Block return of items marked non-returnable
•	Capture return reason

Features and tables
Feature	What it does	Priority	DB Tables
Returns	Main return header	Must Have	returns
Return Lines	Which items are being returned	Must Have	return_lines
Return Payments	How refund was issued	Must Have	return_payments
Stock Update	Stock added back on return	Must Have	stock_movements, inventory

API Endpoints
Method	Endpoint	Who	What it does
GET	/api/sales/:id	Cashier, Supervisor	Fetch original sale to start a return
POST	/api/returns	Cashier, Supervisor	Create a return against an original sale
GET	/api/returns/:id	Cashier, Supervisor	Get return details
GET	/api/returns	Supervisor, Admin	List all returns. Filter by date, outlet.

Business Rules
•	Cannot return more quantity than was originally sold on that line
•	Cannot return a product flagged as non-returnable — return 400 with a clear reason
•	Refund amount cannot exceed the original payment amount
•	If item is restocked: write stock_movement type "return"
•	If item is not restocked (damaged): write stock_movement type "damaged"
•	Return reference must be unique — e.g. RET-20240315-0011

Edge Cases
•	Return on a voided sale — block it, return 400
•	Partial return already done — system must track how much has already been returned per sale line
•	Refund to card but card machine offline — allow store credit as fallback
 
Feature 9 — Pricing & Promotions
What is this?
Products have a standard retail price. You can also set outlet-specific prices. Promotions give a percentage or fixed discount. Promo codes can be applied at the POS. Manual discounts need Supervisor approval.

What to build
•	Standard retail price stored on the product record
•	Optional outlet-specific price — overrides standard price for that outlet
•	Promotions with a valid date range — percentage or fixed amount
•	Promo codes that cashiers can enter at checkout
•	Manual discount — Supervisor must approve

Price resolution order
When calculating the price for a checkout item, use this order: 1) Active promotional price, 2) Outlet-specific price, 3) Standard product price. First match wins.

Features and tables
Feature	What it does	Priority	DB Tables
Standard Price	Set on the product record	Must Have	products
Outlet Price	Override price for a specific outlet	Nice to Have	outlet_pricing
Promotions	Time-limited discounts and promo codes	Must Have	promotions
Sale Discounts	Discount record linked to a specific sale	Must Have	sale_discounts

API Endpoints
Method	Endpoint	Who	What it does
POST	/api/promotions	Super Admin	Create a promotion or promo code
GET	/api/promotions	All roles	List active promotions
PUT	/api/promotions/:id	Super Admin	Edit promotion
POST	/api/outlet-pricing	Super Admin	Set outlet-specific price for a product
GET	/api/products/:id/price	All roles	Get resolved price for a product at a given outlet

Business Rules
•	A promotion past its valid_to date must not be applied — filter these out
•	Manual discounts must log the supervisor id who approved them
•	Promo code lookup is case-insensitive
•	One promo code per sale maximum
 
Feature 10 — Reporting
What is this?
Operational reports for Supervisors and Super Admin. These are clean read-only data queries. No complex BI needed in Phase 1 — just filtered database data returned as structured JSON.

Reports to build
Feature	What it does	Priority	DB Tables
Daily Sales by Outlet	Total sales value per outlet per day	Must Have	sales, sale_lines
Sales by Product	Which products sold, volumes and values	Must Have	sale_lines, products
Sales by Category	Sales totals grouped by product category	Must Have	sale_lines, categories
Sales by User	Per-cashier sales performance	Must Have	sales, users
Refunds & Returns	All return transactions with amounts	Must Have	returns, return_lines
Discount Usage	All discounts applied, who approved them	Must Have	sale_discounts
Stock on Hand	Current inventory levels per outlet	Must Have	inventory
Stock Movement History	Full audit trail of all stock changes	Must Have	stock_movements
Low Stock	Items below their reorder level	Must Have	inventory
Cash Reconciliation	Till session cash expected vs actual vs variance	Must Have	till_sessions, cash_movements

API Endpoints
Method	Endpoint	Who	What it does
GET	/api/reports/sales/daily	Supervisor, Admin	Daily sales by outlet. Params: date, outlet_id
GET	/api/reports/sales/by-product	Supervisor, Admin	Sales by product. Params: from, to, outlet_id
GET	/api/reports/sales/by-category	Supervisor, Admin	Sales by category. Params: from, to
GET	/api/reports/sales/by-user	Supervisor, Admin	Sales by cashier. Params: from, to, outlet_id
GET	/api/reports/returns	Supervisor, Admin	Returns report. Params: from, to, outlet_id
GET	/api/reports/discounts	Supervisor, Admin	Discount usage. Params: from, to
GET	/api/reports/stock/on-hand	All except Cashier	Current stock. Params: outlet_id
GET	/api/reports/stock/movements	All except Cashier	Stock history. Params: from, to, outlet_id
GET	/api/reports/stock/low	Inv Mgr, Supervisor, Admin	Low stock items. Params: outlet_id
GET	/api/reports/cash/reconciliation	Supervisor, Admin	Cash report. Params: from, to, till_id

Business Rules
•	Supervisors see reports for their own outlets only — filter by their assigned outlet ids
•	Super Admin sees everything across all outlets and venues
•	All report endpoints accept from and to date params
•	Reports are read-only — no writes ever happen in a report endpoint
 
Feature 11 — Audit Log
What is this?
Every important action writes a log entry. This is how you track who did what and when — price overrides, stock adjustments, user changes, void sales, and more.

What to log
•	Every completed sale and every void
•	Every return and refund
•	Every manual price override
•	Every manual stock adjustment
•	Every user create, edit, or deactivate
•	Every till session open and close
•	Every cash lift and drop
•	Every login and logout

Features and tables
Feature	What it does	Priority	DB Tables
Audit Log	Central log of all significant system actions	Must Have	audit_log

API Endpoints
Method	Endpoint	Who	What it does
GET	/api/audit-log	Super Admin	View audit log. Params: module, user_id, from, to, reference_type

Business Rules
•	Audit log is append-only — never update or delete a log entry
•	For edits, store both old_value and new_value as JSON
•	Always capture user_id and ip_address on every entry
•	Only Super Admin can read the audit log
 
General Developer Notes
Standard API response format
Use the same JSON structure across all endpoints:
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": { "code": "STOCK_INSUFFICIENT", "message": "Not enough stock" } }

HTTP status codes
Status	When to use
200 OK	Request succeeded — return the data
201 Created	New resource was created (use on POST)
400 Bad Request	Invalid input — validation error or business rule violation
401 Unauthorized	Not logged in or JWT token has expired
403 Forbidden	Logged in but the user role does not have permission
404 Not Found	The requested resource does not exist
409 Conflict	Duplicate — e.g. barcode already exists, email already taken
500 Server Error	Unexpected server error — log it internally, never expose stack trace


Always do these things
•	Use a database transaction for any operation that writes to more than one table — e.g. sale + stock movement + payment must all succeed or all fail together
•	Validate all input before touching the database
•	Use an idempotency key on the payment endpoint to prevent duplicate charges on retry
•	Soft delete only — never hard delete users, products, sales, or stock records
•	Store all money values as DECIMAL(10,2) — never use float for money
•	Store all timestamps in UTC

Never do these things
•	Never store plain text passwords
•	Never let stock go negative — always check before writing
•	Never expose internal error stack traces in the API response
•	Never skip the audit log for important actions
•	Never allow a sale to proceed without an open till session
