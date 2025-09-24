import pandas as pd

try:
    # Read the Excel file
    df = pd.read_excel('/Users/czar-ola-mccartney/Downloads/copy_of_priorityspreadsheet.xlsx')

    # Filter out the row with domain 'oneazcu.com'
    df_filtered = df[df['Domain'] != 'oneazcu.com'].copy()

    # Define the columns to use
    account_name_col = 'Account Name'
    domain_col = 'Domain'
    contact_name_cols = [f'Contact name {i}' for i in range(1, 11)]
    email_cols = ['Email Address 1'] + [f'Email address {i}' for i in range(2, 11)]

    output_string = ""
    account_count = 1

    for index, row in df_filtered.iterrows():
        account_name = row[account_name_col]
        domain = row[domain_col]
        
        output_string += f"{account_count}. {account_name}: {domain}\n"
        
        contact_count = 1
        for name_col, email_col in zip(contact_name_cols, email_cols):
            name = row.get(name_col)
            email = row.get(email_col)
            if pd.notna(name) and pd.notna(email):
                output_string += f"   {contact_count}. {name}: {email}\n"
                contact_count += 1
        
        output_string += "\n\n" # Add extra spacing
        account_count += 1


    # Write to a markdown file
    with open('client_cascade_contacts.md', 'w') as f:
        f.write(output_string)

    print("Successfully updated client_cascade_contacts.md.")

except FileNotFoundError:
    print("Error: The file was not found. Please check the file path.")
except Exception as e:
    print(f"An error occurred: {e}")