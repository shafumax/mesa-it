"use strict";

const scripts = [
  {
    id: "red",
    title: "Configuración de red",
    description: "Muestra IPv4, puerta de enlace y DNS por interfaz conectada.",
    doc: "nettcpip/get-netipconfiguration",
    code: `Get-NetIPConfiguration | ForEach-Object {
    [pscustomobject]@{
        Interfaz = $_.InterfaceAlias
        IPv4     = $_.IPv4Address.IPAddress -join ', '
        Gateway  = $_.IPv4DefaultGateway.NextHop -join ', '
        DNS      = $_.DNSServer.ServerAddresses -join ', '
    }
} | Format-List`,
    sample: "Interfaz : Wi-Fi\nIPv4     : 169.254.8.4\nGateway  :",
    interpretation:
      "En una red IPv4 con DHCP, esta combinación sugiere una dirección autoasignada. Compará con otro cliente del mismo segmento.",
  },
  {
    id: "servicio",
    title: "DNS y conexión al servicio",
    description:
      "Consulta el nombre indicado y comprueba una conexión TCP al puerto elegido.",
    doc: "nettcpip/test-netconnection",
    code: `param(
    [Parameter(Mandatory)]
    [string]$Servidor,

    [ValidateRange(1, 65535)]
    [int]$Puerto = 443
)

$direccion = $null
if (-not [System.Net.IPAddress]::TryParse($Servidor, [ref]$direccion)) {
    Resolve-DnsName -Name $Servidor -DnsOnly -ErrorAction Stop |
        Format-Table Name, Type, IPAddress
}

Test-NetConnection -ComputerName $Servidor -Port $Puerto |
    Format-List ComputerName, RemoteAddress, RemotePort, TcpTestSucceeded`,
    sample:
      "RemoteAddress    : 10.10.4.12\nRemotePort       : 443\nTcpTestSucceeded : True",
    interpretation:
      "Contrastá la IP con la esperada. True confirma que se abrió una conexión TCP a ese destino. Para comprobar HTTPS todavía hace falta abrir la URL.",
  },
  {
    id: "recursos",
    title: "Uso de CPU y memoria",
    description:
      "Toma tres muestras de procesos y ordena cada una por CPU y por memoria.",
    doc: "cimcmdlets/get-ciminstance",
    code: `$procesadores = (Get-CimInstance Win32_ComputerSystem).NumberOfLogicalProcessors
foreach ($muestra in 1..3) {
    $procesos = Get-CimInstance Win32_PerfFormattedData_PerfProc_Process |
        Where-Object { $_.IDProcess -gt 0 -and $_.Name -ne '_Total' } |
        Select-Object Name, IDProcess,
            @{Name='CPU_pct'; Expression={ [math]::Round($_.PercentProcessorTime / $procesadores, 1) }},
            @{Name='RAM_MiB'; Expression={ [math]::Round($_.WorkingSet / 1MB, 1) }}

    "Muestra $muestra - $(Get-Date -Format 'HH:mm:ss')"
    "Mayor uso de CPU"
    $procesos | Sort-Object CPU_pct -Descending | Select-Object -First 5 | Format-Table
    "Mayor uso de memoria"
    $procesos | Sort-Object RAM_MiB -Descending | Select-Object -First 5 | Format-Table
    if ($muestra -lt 3) { Start-Sleep -Seconds 2 }
}`,
    sample:
      "Name       IDProcess   CPU_pct   RAM_MiB\nappdemo         4120      74.5     380.2",
    interpretation:
      "La CPU está expresada como porcentaje del equipo y la RAM como conjunto de trabajo en MiB. Buscá si el consumo se repite durante la demora.",
  },
  {
    id: "espacio",
    title: "Espacio libre por unidad",
    description:
      "Lista capacidad y espacio disponible de las unidades fijas con letra asignada.",
    doc: "storage/get-volume",
    code: `Get-Volume |
    Where-Object { $_.DriveType -eq 'Fixed' -and $_.DriveLetter } |
    Select-Object DriveLetter,
        @{Name='LibresGiB'; Expression={ [math]::Round($_.SizeRemaining / 1GB, 1) }},
        @{Name='TotalGiB'; Expression={ [math]::Round($_.Size / 1GB, 1) }}`,
    sample:
      "DriveLetter   LibresGiB   TotalGiB\nC                     3        238\nD                    90        465",
    interpretation:
      "Si el instalador necesita 8 GiB en C:, faltan 5 GiB en esa unidad.",
  },
  {
    id: "impresion",
    title: "Estado de la cola de impresión",
    description:
      "Muestra el servicio, la impresora predeterminada y los trabajos visibles.",
    doc: "printmanagement/get-printjob",
    code: `$servicio = Get-Service -Name Spooler -ErrorAction Stop
$servicio | Format-Table Name, Status
if ($servicio.Status -eq 'Running') {
    $predeterminada = Get-CimInstance Win32_Printer -Filter 'Default = TRUE'
    "Impresora predeterminada: $($predeterminada.Name)"
    foreach ($impresora in Get-Printer) {
        "Cola: $($impresora.Name)"
        Get-PrintJob -PrinterName $impresora.Name |
            Select-Object ID, JobStatus, SubmittedTime | Format-Table
    }
}`,
    sample:
      "Name      Status\nSpooler   Running\nImpresora predeterminada: Oficina\nCola: Oficina",
    interpretation:
      "Si la cola esperada está vacía, verificá la impresora que eligió la aplicación. Puede ser distinta de la predeterminada.",
  },
  {
    id: "eventos",
    title: "Errores cerca de una hora",
    description:
      "Busca errores y eventos críticos de Aplicación en una ventana de diez minutos.",
    doc: "microsoft.powershell.diagnostics/get-winevent",
    code: `param([datetime]$Hora = (Get-Date))

$filtro = @{
    LogName   = 'Application'
    Level     = 1, 2
    StartTime = $Hora.AddMinutes(-5)
    EndTime   = $Hora.AddMinutes(5)
}
try {
    Get-WinEvent -FilterHashtable $filtro -ErrorAction Stop |
        Format-List TimeCreated, ProviderName, Id, Message
}
catch {
    if ($_.FullyQualifiedErrorId -like 'NoMatchingEventsFound*') {
        'No se encontraron errores en ese intervalo.'
    } else {
        throw
    }
}`,
    sample:
      "ProviderName : Application Error\nId           : 1000\nMessage      : … appdemo.exe …",
    interpretation:
      "Compará el nombre del proceso y la hora con el cierre reportado. Puede haber errores de otras aplicaciones en el mismo intervalo.",
  },
];
