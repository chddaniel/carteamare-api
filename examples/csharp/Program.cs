// Company by CUI with .NET 8 HttpClient + System.Text.Json. No NuGet packages.
//   dotnet run -- 14399840
// Optional free key: export CARTEAMARE_API_KEY=cm_...  (https://carteamare.ro/api/cheie)
using System.Net.Http.Json;
using System.Text.Json.Serialization;

var cui = args.Length > 0 ? args[0] : "14399840";
using var http = new HttpClient { BaseAddress = new Uri("https://carteamare.ro/api/v1/") };
var key = Environment.GetEnvironmentVariable("CARTEAMARE_API_KEY");
if (!string.IsNullOrEmpty(key)) http.DefaultRequestHeaders.Add("X-API-Key", key);

using var res = await http.GetAsync($"companies/{Uri.EscapeDataString(cui)}");
if (!res.IsSuccessStatusCode)
{
    var err = await res.Content.ReadFromJsonAsync<ErrorEnvelope>();
    Console.Error.WriteLine($"{(int)res.StatusCode} {err?.Error.Code}: {err?.Error.Message}");
    return 1;
}

var f = (await res.Content.ReadFromJsonAsync<Envelope<Company>>())!.Data;
Console.WriteLine($"{f.Name} (CUI {f.Cui})");
Console.WriteLine($"Stare: {f.Status.Label}");
Console.WriteLine($"Platitor TVA: {(f.Tax.Vat.Active == true ? "da" : "nu")}");
Console.WriteLine($"e-Factura: {(f.Tax.EInvoice.Active == true ? "da" : "nu")}");
if (f.LatestFinancials is { } b)
    Console.WriteLine($"{b.Year}: cifra de afaceri {b.Revenue:N0} lei, profit net {b.ProfitNet:N0} lei");
Console.WriteLine(f.Links.Web);
return 0;

record Envelope<T>([property: JsonPropertyName("data")] T Data);
record ErrorEnvelope([property: JsonPropertyName("error")] ApiError Error);
record ApiError([property: JsonPropertyName("code")] string Code, [property: JsonPropertyName("message")] string Message);
record Flag([property: JsonPropertyName("active")] bool? Active, [property: JsonPropertyName("since")] string? Since);
record Status([property: JsonPropertyName("code")] string? Code, [property: JsonPropertyName("label")] string? Label);
record Tax(
    [property: JsonPropertyName("vat")] Flag Vat,
    [property: JsonPropertyName("e_invoice")] Flag EInvoice,
    [property: JsonPropertyName("anaf_inactive")] Flag AnafInactive);
record Financials(
    [property: JsonPropertyName("year")] int Year,
    [property: JsonPropertyName("revenue")] long? Revenue,
    [property: JsonPropertyName("profit_net")] long? ProfitNet,
    [property: JsonPropertyName("employees")] int? Employees);
record Links([property: JsonPropertyName("web")] string? Web);
record Company(
    [property: JsonPropertyName("cui")] long Cui,
    [property: JsonPropertyName("name")] string? Name,
    [property: JsonPropertyName("status")] Status Status,
    [property: JsonPropertyName("tax")] Tax Tax,
    [property: JsonPropertyName("latest_financials")] Financials? LatestFinancials,
    [property: JsonPropertyName("links")] Links Links);
