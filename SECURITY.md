# Security

This is a party game for a home network you trust. Do not put it on the internet.

- The server listens on all network interfaces, on the first free port from 8040 to 8050.
- Traffic is plain HTTP, and there are no accounts. Anyone on the same network can join.
- Only the laptop running the server can open the TV page. Other devices get only the phone page.
- In most games the answers are sent to the phones, so a determined friend could cheat. Sudoku solutions are not.
- Names and selfies stay in the browsers used to play. They are not uploaded to an online service.
- The pages load nothing from the internet. To find its own Wi-Fi address, the server asks the system which network it would use to reach 8.8.8.8. Nothing is sent there.

Only the latest release gets fixes.

To report a vulnerability, use **Security > Report a vulnerability** on GitHub. Please do not put the details in a public issue.
