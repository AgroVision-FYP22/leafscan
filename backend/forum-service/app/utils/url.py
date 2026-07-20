def extract_id_from_url(url: str) -> str:
    """
    Extracts the ID from a given URL.
    
    Args:
        url (str): The URL from which to extract the ID.
        
    Returns:
        str: The extracted ID.
    """
    if not url:
        raise ValueError("URL cannot be empty")
    
    parts = url.split('/')
    last_part = parts[-1]
    if not last_part:
        raise ValueError("No ID found in the URL")
    public_id = str(last_part.split('.')[0])
    
    return "forum_images/" + public_id.strip()

    
     
    