-- Sample data for testing
-- Insert a test user (password: Test@123)
INSERT OR IGNORE INTO users (email, username, hashed_password, full_name, monthly_budget, currency)
VALUES (
    'test@example.com',
    'testuser',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkEOYz8qGqy5hXhYJ5zYzXzXzXzXzXzXzX',  -- This is a placeholder
    'Test User',
    50000,
    'INR'
);

-- Sample transactions
INSERT OR IGNORE INTO transactions (user_id, amount, category, description, transaction_type, date)
VALUES 
    (1, 1200, 'food', 'Lunch at restaurant', 'expense', datetime('now', '-5 days')),
    (1, 3500, 'groceries', 'Weekly grocery shopping', 'expense', datetime('now', '-7 days')),
    (1, 500, 'transport', 'Uber ride', 'expense', datetime('now', '-3 days')),
    (1, 15000, 'salary', 'Monthly salary', 'income', datetime('now', '-10 days')),
    (1, 2000, 'entertainment', 'Netflix subscription', 'expense', datetime('now', '-2 days')),
    (1, 5000, 'shopping', 'Amazon purchase', 'expense', datetime('now', '-4 days')),
    (1, 2000, 'bills', 'Electricity bill', 'expense', datetime('now', '-8 days'));

-- Sample goals
INSERT OR IGNORE INTO goals (user_id, name, target_amount, current_amount, deadline, category, priority)
VALUES 
    (1, 'Vacation to Goa', 50000, 15000, datetime('now', '+90 days'), 'vacation', 3),
    (1, 'Emergency Fund', 100000, 25000, datetime('now', '+180 days'), 'emergency', 5),
    (1, 'New Laptop', 80000, 10000, datetime('now', '+120 days'), 'education', 2);