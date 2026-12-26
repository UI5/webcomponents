commit 8d4ef22476fb651250b98a37741bf0753c40e091
Author: Petya Markova <petya.markova@sap.com>
Date:   Tue Dec 22 09:02:03 2026 +0200

    fix(ui5-shellbar): add missing ShellBarBranding import to sample (#14392)
    
    fix(ui5-shellbar): add missing ShellBarBranding import to sample main.js files
    
    The TrialExample and MultipleProductiveInstances samples used
    ui5-shellbar-branding in their HTML but did not import ShellBarBranding
    in main.js. Without the import the custom element is never registered,
    so the playground's *:not(:defined){display:none} rule permanently hides
    the branding area.
    
    Co-authored-by: ilhan orhan <ilhan.orhan007@gmail.com>
