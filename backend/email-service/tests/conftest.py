def pytest_html_report_title(report):
    report.title = "Email Service Test Report"

def pytest_configure(config):
    
    metadata = getattr(config, "_metadata", None)
    if isinstance(metadata, dict):
        metadata["Service"] = "email-service"
        metadata["Environment"] = "local"
        metadata["Python"] = config._metadata.get("Python") if hasattr(config, "_metadata") else None