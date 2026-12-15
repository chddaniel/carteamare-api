// Excel / Power BI Power Query: company data for a column of CUIs.
// Setup: see README.md. Expects a table named "CUIs" with a column "CUI",
// and (optional) a named cell "CarteaMareKey" with your free key.
let
    ApiKey = try Text.From(Excel.CurrentWorkbook(){[Name="CarteaMareKey"]}[Content]{0}[Column1]) otherwise "",
    GetCompany = (cui as any) as record =>
        let
            Id = Text.Remove(Text.Upper(Text.Trim(Text.From(cui))), {"R", "O", " "}),
            Response = Web.Contents(
                "https://carteamare.ro/api/v1",
                [
                    RelativePath = "companies/" & Id,
                    Headers = if ApiKey = "" then [Accept = "application/json"] else [Accept = "application/json", #"X-API-Key" = ApiKey],
                    ManualStatusHandling = {400, 404, 429}
                ]
            ),
            Json = Json.Document(Response),
            Result = if Record.HasFields(Json, "data") then
                let f = Json[data], lf = f[latest_financials] in [
                    Denumire = f[name],
                    Stare = f[status][label],
                    TVA = f[tax][vat][active],
                    #"e-Factura" = f[tax][e_invoice][active],
                    #"Inactiv ANAF" = f[tax][anaf_inactive][active],
                    Judet = f[address][county],
                    CAEN = if f[caen] = null then null else f[caen][code],
                    #"Datorii ANAF" = if f[debts] = null then null else f[debts][total],
                    #"Scor risc" = if f[risk] = null then null else f[risk][score],
                    #"Cifra de afaceri" = if lf = null then null else lf[revenue],
                    #"An bilant" = if lf = null then null else lf[year],
                    Link = f[links][web],
                    Eroare = null
                ]
            else [Eroare = Json[error][message]]
        in
            Result,
    Source = Excel.CurrentWorkbook(){[Name="CUIs"]}[Content],
    WithData = Table.AddColumn(Source, "CarteaMare", each GetCompany([CUI])),
    Expanded = Table.ExpandRecordColumn(WithData, "CarteaMare",
        {"Denumire", "Stare", "TVA", "e-Factura", "Inactiv ANAF", "Judet", "CAEN", "Datorii ANAF", "Scor risc", "Cifra de afaceri", "An bilant", "Link", "Eroare"})
in
    Expanded
